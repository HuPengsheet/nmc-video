#!/usr/bin/env python3
"""Generate a Remotion narration manifest from a segmented Markdown script."""

import argparse
import base64
from concurrent.futures import ThreadPoolExecutor
from decimal import Decimal, ROUND_CEILING, ROUND_HALF_UP
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import tempfile
import time
import unicodedata
from urllib.error import HTTPError, URLError
from urllib.parse import quote
from urllib.request import HTTPRedirectHandler, Request, build_opener
from uuid import uuid4


ROOT = Path(__file__).resolve().parents[1]
API_URL = "https://voice.cn-beijing.volces.com/api/v3/text-to-speech/{voice_id}/streaming"
DEFAULT_VOICE_ID = "multi_male_kuailexiaodong_v3_uranus_bigtts"
MODEL_ID = "doubao-seed-tts-3.0"
VOICE_INSTRUCTIONS = (
    "像给熟悉开发的朋友分享本周值得看的开源项目，自然清晰、干脆利落、语气平实带分享感，"
    "句间停顿自然，英文项目名读清楚。"
)
SAMPLE_RATE = 48000
FPS = 30
ATTEMPTS = 3


class GenerationError(Exception):
    def __init__(self, message, *, retryable=True, retry_after=0):
        super().__init__(message)
        self.retryable = retryable
        self.retry_after = retry_after


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


def read_segments(script):
    segments = []
    ids = set()
    for line_number, line in enumerate(script.read_text(encoding="utf-8").splitlines(), 1):
        if not re.match(r"^\|\s*\d{2,}-", line):
            continue
        fields = [field.strip() for field in line.strip("|").split("|", 5)]
        if len(fields) != 6:
            raise ValueError(f"{script}:{line_number}: expected six columns")
        segment_id, chapter, shape, visual, spoken, raw_subtitles = fields
        subtitles = json.loads(raw_subtitles)
        if segment_id in ids or not re.fullmatch(r"\d{2,}-[a-z0-9-]+", segment_id):
            raise ValueError(f"{script}:{line_number}: invalid or duplicate segment ID")
        if not spoken or not isinstance(subtitles, list) or not subtitles:
            raise ValueError(f"{script}:{line_number}: missing narration or subtitle list")
        if any(not isinstance(cue, str) or not any(map(str.isalnum, cue)) for cue in subtitles):
            raise ValueError(f"{script}:{line_number}: invalid subtitle cue")
        ids.add(segment_id)
        segments.append({
            "id": segment_id,
            "chapter": chapter,
            "shape": shape,
            "visual": visual,
            "text": spoken,
            "subtitles": subtitles,
        })
    if not segments:
        raise ValueError(f"No segment rows found in {script}")
    return segments


def request_payload(spoken, speed):
    return {
        "text": spoken,
        "model_id": MODEL_ID,
        "enable_subtitle": True,
        "output_format": {"format": "mp3", "sample_rate": SAMPLE_RATE},
        "voice_settings": {"instructions": [VOICE_INSTRUCTIONS], "speed": speed},
    }


def read_events(lines):
    audio = bytearray()
    alignment = []
    completed = False
    for line in lines:
        if not line.strip():
            continue
        event = json.loads(line)
        kind = event["event"]
        if kind == "audio":
            audio.extend(base64.b64decode(event["audio"], validate=True))
        elif kind == "alignment":
            alignment.append(event)
        elif kind == "final":
            completed = event.get("is_final") is True
        elif kind == "error":
            raise GenerationError(json.dumps(event["error"], ensure_ascii=False))
    if not completed or not audio:
        raise GenerationError("Stream did not deliver audio and a successful final event")
    return audio, alignment


def request_audio(payload, voice_id, api_key):
    request_id = str(uuid4())
    request = Request(
        API_URL.format(voice_id=quote(voice_id, safe="")),
        data=json.dumps(payload, ensure_ascii=False).encode("utf-8"),
        headers={
            "Content-Type": "application/json",
            "X-Api-Key": api_key,
            "X-Request-Id": request_id,
        },
        method="POST",
    )
    log_id = "-"
    try:
        with build_opener(NoRedirect()).open(request, timeout=180) as response:
            log_id = response.headers.get("X-Tt-Logid", "-")
            return read_events(response)
    except HTTPError as error:
        with error:
            log_id = error.headers.get("X-Tt-Logid", "-")
            retry_header = error.headers.get("Retry-After", "")
            body = error.read(4096).decode("utf-8", errors="replace")
        raise GenerationError(
            f"HTTP {error.code} (request {request_id}, log {log_id}): {body}"
            .replace(api_key, "[已隐藏]"),
            retryable=error.code in (408, 425, 429) or 500 <= error.code < 600,
            retry_after=int(retry_header) if retry_header.isdecimal() else 0,
        ) from None
    except (URLError, OSError) as error:
        raise GenerationError(f"{type(error).__name__} (request {request_id})") from None
    except GenerationError as error:
        raise GenerationError(
            f"{error} (request {request_id}, log {log_id})".replace(api_key, "[已隐藏]")
        ) from None
    except (ValueError, TypeError, KeyError):
        raise GenerationError(
            f"Invalid stream (request {request_id}, log {log_id})".replace(api_key, "[已隐藏]")
        ) from None


def probe(path):
    """Measure decoded duration without counting MP3 encoder delay or padding."""
    result = subprocess.run(
        ["ffprobe", "-v", "error", "-select_streams", "a:0",
         "-show_entries", "stream=codec_name,sample_rate",
         "-of", "json", str(path)],
        capture_output=True,
        text=True,
    )
    if result.returncode or result.stderr:
        raise GenerationError(f"ffprobe rejected {path.name}")
    try:
        info = json.loads(result.stdout)
        audio = info["streams"][0]
    except (ValueError, KeyError, IndexError, ArithmeticError):
        raise GenerationError(f"Missing audio duration or stream in {path.name}") from None
    if audio.get("codec_name") != "mp3" or audio.get("sample_rate") != str(SAMPLE_RATE):
        raise GenerationError(f"Unexpected codec or sample rate in {path.name}")
    result = subprocess.run(
        ["ffmpeg", "-v", "error", "-xerror", "-i", str(path),
         "-map", "0:a:0", "-ac", "1", "-f", "s16le", "-"],
        capture_output=True,
    )
    if result.returncode or result.stderr:
        raise GenerationError(f"ffmpeg could not decode {path.name}")
    samples = len(result.stdout) // 2
    if not samples:
        raise GenerationError(f"Empty decoded audio in {path.name}")
    return Decimal(samples) / SAMPLE_RATE


def process_segment(segment, output, alignment_dir, staging, voice_id, speed, api_key, force):
    segment_id = segment["id"]
    path = output / f"{segment_id}.mp3"
    alignment_path = alignment_dir / f"{segment_id}.json"
    payload = request_payload(segment["text"], speed)
    if not force and path.is_file() and alignment_path.is_file():
        try:
            cache = json.loads(alignment_path.read_text(encoding="utf-8"))
            if cache["voiceId"] == voice_id and cache["request"] == payload:
                duration = probe(path)
                print(f"{segment_id}: reused ({float(duration):.6f}s)", flush=True)
                return duration, cache["events"]
        except (GenerationError, OSError, ValueError, KeyError, TypeError):
            print(f"{segment_id}: existing take needs regeneration", flush=True)

    if not api_key:
        raise GenerationError("Set DOUBAO_API_KEY to generate missing or forced audio.")
    for attempt in range(1, ATTEMPTS + 1):
        audio_stage = staging / path.name
        alignment_stage = staging / alignment_path.name
        try:
            audio, alignment = request_audio(payload, voice_id, api_key)
            audio_stage.write_bytes(audio)
            duration = probe(audio_stage)
            cache = {"voiceId": voice_id, "request": payload, "events": alignment}
            alignment_stage.write_text(
                (json.dumps(cache, ensure_ascii=False, indent=2) + "\n")
                .replace(api_key, "[已隐藏]"),
                encoding="utf-8",
            )
            print(f"{segment_id}: generated ({float(duration):.6f}s)", flush=True)
            return duration, alignment
        except GenerationError as error:
            audio_stage.unlink(missing_ok=True)
            alignment_stage.unlink(missing_ok=True)
            print(f"{segment_id}: attempt {attempt}/{ATTEMPTS}: {error}", flush=True)
            if not error.retryable or attempt == ATTEMPTS:
                raise
            retry_delay = max(2 ** attempt, error.retry_after)
        time.sleep(retry_delay)


def normalize_text(text):
    return "".join(filter(str.isalnum, unicodedata.normalize("NFKC", text).casefold()))


def word_boundaries(cues, alignment, duration):
    """Match the script's cuts to boundaries between timestamped words."""
    text = []
    offsets = {}
    cursor = 0
    previous_start = previous_end = Decimal(0)
    try:
        for event in alignment:
            for word in event["words"]:
                token = normalize_text(word["word"])
                if not token:
                    continue
                start = Decimal(str(word["startTime"]))
                end = Decimal(str(word["endTime"]))
                if (not start.is_finite() or not end.is_finite()
                        or start < previous_start or end < max(start, previous_end)):
                    return None
                offsets[cursor] = (previous_end + start) / 2
                cursor += len(token)
                text.append(token)
                previous_start, previous_end = start, end
    except (ArithmeticError, AttributeError, KeyError, TypeError, ValueError):
        return None

    if "".join(text) != "".join(cues):
        return None
    boundaries = [Decimal(0)]
    cursor = 0
    for cue in cues[:-1]:
        cursor += len(cue)
        boundary = offsets.get(cursor)
        if boundary is None or not boundaries[-1] < boundary < duration:
            return None
        boundaries.append(boundary)
    return boundaries + [duration]


def srt_time(milliseconds):
    seconds, millis = divmod(milliseconds, 1000)
    minutes, seconds = divmod(seconds, 60)
    hours, minutes = divmod(minutes, 60)
    return f"{hours:02}:{minutes:02}:{seconds:02},{millis:03}"


def make_timeline(segments, takes, output):
    start_frame = 0
    manifest_segments = []
    srt = []
    for segment, (duration, alignment) in zip(segments, takes):
        duration_frames = int((duration * FPS).to_integral_value(rounding=ROUND_CEILING))
        start_sec = Decimal(start_frame) / FPS
        subtitles = segment["subtitles"]
        if duration_frames < len(subtitles):
            raise GenerationError(f"{segment['id']}: audio has fewer frames than subtitle cues")
        normalized = [normalize_text(cue) for cue in subtitles]
        boundaries = word_boundaries(normalized, alignment, duration)
        source = "word-timestamps"
        if boundaries is None:
            weights = [len(cue) for cue in normalized]
            boundaries = [Decimal(0)]
            consumed = 0
            for weight in weights[:-1]:
                consumed += weight
                boundaries.append(duration * consumed / sum(weights))
            boundaries.append(duration)
            source = "character-weights"

        elapsed_frames = 0
        cues = []
        for index, (cue, start, end) in enumerate(zip(subtitles, boundaries, boundaries[1:])):
            if index == len(subtitles) - 1:
                end_frame = duration_frames
            else:
                end_frame = int((end * FPS).to_integral_value(rounding=ROUND_HALF_UP))
                end_frame = min(duration_frames - len(subtitles) + index + 1,
                                max(elapsed_frames + 1, end_frame))
            start_ms = int(((start_sec + start) * 1000).to_integral_value(rounding=ROUND_HALF_UP))
            end_ms = int(((start_sec + end) * 1000).to_integral_value(rounding=ROUND_HALF_UP))
            cues.append({
                "text": cue,
                "startFrame": start_frame + elapsed_frames,
                "endFrame": start_frame + end_frame,
                "startSec": float(start_sec + start),
                "endSec": float(start_sec + end),
            })
            srt.append(
                f"{len(srt) + 1}\n{srt_time(start_ms)} --> {srt_time(end_ms)}\n{cue}\n"
            )
            elapsed_frames = end_frame
        manifest_segments.append({
            **segment,
            "path": (output / f"{segment['id']}.mp3").relative_to(ROOT.parent / "out" / "public").as_posix(),
            "durationSec": float(duration),
            "durationFrames": duration_frames,
            "startFrame": start_frame,
            "subtitleAlignment": source,
            "subtitleTimeline": cues,
        })
        start_frame += duration_frames
    manifest = {
        "fps": FPS,
        "totalDurationSec": float(sum(duration for duration, _ in takes)),
        "totalDurationFrames": start_frame,
        "segments": manifest_segments,
    }
    return json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", "\n".join(srt)


def write_atomic(path, content):
    with tempfile.NamedTemporaryFile(
        mode="w", dir=path.parent, encoding="utf-8", newline="\n", delete=False
    ) as file:
        scratch = Path(file.name)
        try:
            file.write(content)
            file.close()
            scratch.replace(path)
        finally:
            scratch.unlink(missing_ok=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--project", required=True, help="project directory name under ../out/")
    parser.add_argument("--script", type=Path, help="override path to segmented Markdown script (default: ../out/<project>/02-script.md)")
    parser.add_argument("--workers", type=int, default=2, choices=(1, 2, 3))
    parser.add_argument("--force", action="store_true", help="regenerate valid audio too")
    parser.add_argument("--segment", action="append", default=[],
                        help="with --force, regenerate only these valid IDs (repeatable)")
    parser.add_argument("--voice-id", default=DEFAULT_VOICE_ID)
    parser.add_argument("--speed", type=float, default=1.15)
    args = parser.parse_args()
    if not re.fullmatch(r"[a-zA-Z0-9][a-zA-Z0-9_-]*", args.project):
        parser.error("--project must be a directory name")
    if args.segment and not args.force:
        parser.error("--segment requires --force")
    if not re.fullmatch(r"[a-zA-Z0-9_-]+", args.voice_id):
        parser.error("--voice-id must contain only letters, numbers, underscores or hyphens")
    if not 0.5 <= args.speed <= 2.0:
        parser.error("--speed must be between 0.5 and 2.0")
    if not all(shutil.which(command) for command in ("ffprobe", "ffmpeg")):
        parser.error("ffprobe and ffmpeg are required")

    out_root = ROOT.parent / "out"
    output = out_root / "public" / "audio" / args.project
    episode_out = out_root / args.project
    alignment_dir = episode_out / "doubao-tts-3.0-align"
    script_path = args.script if args.script else episode_out / "02-script.md"
    segments = read_segments(script_path)
    reruns = set(args.segment)
    if reruns - {segment["id"] for segment in segments}:
        parser.error("Unknown --segment ID")
    output.mkdir(parents=True, exist_ok=True)
    alignment_dir.mkdir(parents=True, exist_ok=True)
    api_key = os.environ.get("DOUBAO_API_KEY")
    with tempfile.TemporaryDirectory(dir=episode_out) as temporary:
        staging = Path(temporary)
        with ThreadPoolExecutor(max_workers=args.workers) as pool:
            jobs = [
                pool.submit(process_segment, segment, output, alignment_dir, staging,
                            args.voice_id, args.speed, api_key,
                            args.force and (not reruns or segment["id"] in reruns))
                for segment in segments
            ]
            takes = []
            failures = []
            for segment, job in zip(segments, jobs):
                try:
                    takes.append(job.result())
                except (GenerationError, OSError) as error:
                    failures.append(f"{segment['id']}: {error}")
        if failures:
            raise SystemExit("Batch incomplete. Published audio remains unchanged.\n"
                             + "\n".join(failures))

        manifest, srt = make_timeline(segments, takes, output)
        for path in staging.iterdir():
            target_dir = output if path.suffix == ".mp3" else alignment_dir
            path.replace(target_dir / path.name)
        write_atomic(episode_out / "captions.srt", srt)
        write_atomic(episode_out / "audio-manifest.json", manifest)
        write_atomic(output / "manifest.json", manifest)

    durations = [duration for duration, _ in takes]
    aligned = sum(
        segment["subtitleAlignment"] == "word-timestamps"
        for segment in json.loads(manifest)["segments"]
    )
    print(f"{len(segments)} MP3s, {sum(durations):.6f} seconds, "
          f"shortest {min(durations):.6f} seconds, longest {max(durations):.6f} seconds, "
          f"word timestamps for {aligned}/{len(segments)} segments")


if __name__ == "__main__":
    main()
