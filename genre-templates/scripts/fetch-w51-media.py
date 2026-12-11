#!/usr/bin/env python3
"""Download and verify the four official W51 GitHub Weekly media sets."""

import json
import shutil
import subprocess
import tempfile
import time
from concurrent.futures import ThreadPoolExecutor
from dataclasses import dataclass
from pathlib import Path
from typing import Optional
from urllib.error import HTTPError, URLError
from urllib.parse import quote
from urllib.request import Request, urlopen


OUTPUT = Path(__file__).resolve().parents[2] / "out/public/media/2026-w51-github-weekly/official"
UNSLOTH = "unslothai/unsloth"
SELLBIRD = "ethanplusai/sellbird"
LANGBOT = "langbot-app/LangBot"
FFRAMES = "dmtrKovalenko/fframes"
ATTACHMENTS = "https://github.com/user-attachments/assets"
IMAGE_CODECS = {".jpg": "mjpeg", ".png": "png"}
FPS = 30
CLIP_SECONDS = 12


@dataclass(frozen=True)
class Asset:
    repository: str
    source: str
    output: str
    fallback: Optional[str] = None
    start_seconds: Optional[int] = None

    def url(self, source):
        if source.startswith("https://"):
            return source
        branch = "master" if self.repository == LANGBOT else "main"
        return f"https://raw.githubusercontent.com/{self.repository}/{branch}/{quote(source)}"


ASSETS = (
    Asset(UNSLOTH, "images/unsloth-desktop-qwen4.png", "unsloth-desktop.png"),
    # Assistant shows a completed Ollama run and its responses at 2880×941.
    Asset(UNSLOTH, "images/Assistant.png", "unsloth-assistant.png"),
    Asset(SELLBIRD, "docs/screenshots/in-claude-light.png", "sellbird-in-claude.png"),
    Asset(SELLBIRD, "docs/screenshots/in-codex-light.png", "sellbird-in-codex.png"),
    Asset(SELLBIRD, "docs/screenshots/today-light.png", "sellbird-today.png"),
    Asset(SELLBIRD, "docs/screenshots/outbound-light.png", "sellbird-outbound.png"),
    Asset(SELLBIRD, "docs/screenshots/numbers-light.png", "sellbird-numbers.png"),
    Asset(LANGBOT, "res/langbot-overview-zh.png", "langbot-overview-zh.png",
          fallback="res/langbot-overview.png"),
    Asset(LANGBOT, "res/dashboard-overview-zh.png", "langbot-dashboard-zh.png",
          fallback="res/dashboard-overview.png"),
    Asset(LANGBOT, "res/langbot-overview.png", "langbot-overview.png"),
    Asset(FFRAMES, "examples/_previews/fframes-intro.jpg", "fframes-intro.jpg"),
    Asset(FFRAMES, "examples/_previews/made-of-motion.jpg", "fframes-motion.jpg"),
    Asset(FFRAMES, "examples/_previews/arm.jpg", "fframes-arm.jpg"),
    Asset(FFRAMES, "examples/_previews/signal-lab.jpg", "fframes-signal.jpg"),
    Asset(FFRAMES, "examples/_previews/marketing.jpg", "fframes-marketing.jpg"),
    Asset(FFRAMES, "examples/_previews/shaders.jpg", "fframes-shaders.jpg"),
    Asset(FFRAMES, f"{ATTACHMENTS}/3c51ccae-3541-4c79-817c-f544cf83e415", "fframes-motion.mp4",
          start_seconds=4),
    Asset(FFRAMES, f"{ATTACHMENTS}/9fdfd7b6-121b-4b49-bbf4-6f34d240f3a5", "fframes-intro.mp4",
          start_seconds=26),
)


def download(url, destination):
    request = Request(url, headers={"User-Agent": "github-weekly-media-fetcher"})
    for attempt in range(3):
        try:
            with urlopen(request, timeout=45) as response, destination.open("wb") as output:
                expected_size = response.headers.get("Content-Length")
                shutil.copyfileobj(response, output)
            size = destination.stat().st_size
            if size == 0 or (expected_size and size != int(expected_size)):
                raise ConnectionError(f"Incomplete download ({size} bytes received)")
            return
        except HTTPError as error:
            if attempt == 2 or (error.code < 500 and error.code != 429):
                raise
        except (URLError, TimeoutError, ConnectionError):
            if attempt == 2:
                raise
        time.sleep(2 ** attempt)


def run(*command):
    result = subprocess.run(command, capture_output=True)
    if result.returncode or result.stderr:
        raise ValueError(result.stderr.decode(errors="replace").strip() or f"{command[0]} failed")
    return result.stdout


def transcode(source, destination, start_seconds):
    run(
        "ffmpeg", "-v", "error", "-xerror", "-nostdin", "-ss", str(start_seconds),
        "-i", str(source), "-t", str(CLIP_SECONDS), "-map", "0:v:0", "-an", "-sn", "-dn",
        "-vf", f"fps={FPS},pad=ceil(iw/2)*2:ceil(ih/2)*2,setsar=1",
        "-c:v", "libx264", "-preset", "fast", "-crf", "16", "-pix_fmt", "yuv420p",
        "-movflags", "+faststart", str(destination),
    )


def validate_motion(path):
    # Sample twice per second. Average luma differences at 64×36 suppress encoder noise.
    width, height = 64, 36
    pixels = width * height
    samples = run(
        "ffmpeg", "-v", "error", "-xerror", "-i", str(path),
        "-vf", f"fps=2,scale={width}:{height}:flags=area", "-pix_fmt", "gray",
        "-f", "rawvideo", "pipe:1",
    )
    frames = [samples[offset:offset + pixels] for offset in range(0, len(samples), pixels)]
    if len(frames) != CLIP_SECONDS * 2 or max(map(max, frames)) < 48:
        raise ValueError("Incomplete or blank video samples")
    changes = [sum(abs(a - b) for a, b in zip(before, after)) / pixels
               for before, after in zip(frames, frames[1:])]
    if max(changes) < 2:
        raise ValueError("No visible motion in the sampled frames")


def probe(path, asset, source_url):
    info = json.loads(run(
        "ffprobe", "-v", "error", "-count_frames", "-show_streams", "-show_format", "-of",
        "json", str(path),
    ))
    streams = info.get("streams", [])
    if len(streams) != 1 or streams[0]["codec_type"] != "video":
        raise ValueError("Expected one visual stream with no other tracks")
    stream = streams[0]
    width, height = stream["width"], stream["height"]
    size = path.stat().st_size
    if min(width, height, size) <= 0 or int(info["format"]["size"]) != size:
        raise ValueError("Invalid visual dimensions or file size")

    codec = stream["codec_name"]
    frame_count = int(stream["nb_read_frames"])
    entry = {
        "path": path.name,
        "repository": asset.repository,
        "source_url": source_url,
        "width": width,
        "height": height,
        "size_bytes": size,
        "codec": codec,
        "duration_seconds": None,
    }
    if asset.start_seconds is None:
        if codec != IMAGE_CODECS[path.suffix] or frame_count != 1:
            raise ValueError(f"Expected a single {path.suffix} still image")
        return entry

    duration = float(stream["duration"])
    if (
        codec != "h264" or stream["pix_fmt"] != "yuv420p" or width % 2 or height % 2
        or stream["avg_frame_rate"] != f"{FPS}/1" or stream["r_frame_rate"] != f"{FPS}/1"
        or frame_count != CLIP_SECONDS * FPS or duration != CLIP_SECONDS
    ):
        raise ValueError(f"Unexpected video encoding or clip length: {stream}")

    validate_motion(path)
    entry.update(
        duration_seconds=duration,
        frame_count=frame_count,
        fps=FPS,
        pixel_format=stream["pix_fmt"],
        audio_streams=0,
        source_start_seconds=asset.start_seconds,
        source_end_seconds=asset.start_seconds + CLIP_SECONDS,
    )
    return entry


def fetch(asset, scratch):
    destination = scratch / asset.output
    is_video = asset.start_seconds is not None
    source = scratch / f"source-{destination.name}" if is_video else destination
    url = asset.url(asset.source)
    try:
        download(url, source)
    except HTTPError as error:
        if error.code != 404 or asset.fallback is None:
            raise
        url = asset.url(asset.fallback)
        download(url, source)
    if is_video:
        transcode(source, destination, asset.start_seconds)
    return probe(destination, asset, url)


def main():
    for executable in ("ffmpeg", "ffprobe"):
        if shutil.which(executable) is None:
            raise SystemExit(f"{executable} is required on PATH")

    OUTPUT.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(prefix=".fetch-w51-", dir=OUTPUT) as directory:
        scratch = Path(directory)
        entries = []
        with ThreadPoolExecutor(max_workers=4) as pool:
            pending = [(asset, pool.submit(fetch, asset, scratch)) for asset in ASSETS]
            for asset, future in pending:
                try:
                    entry = future.result()
                except (OSError, ValueError, KeyError) as error:
                    raise SystemExit(f"{asset.output}: {error}") from error
                entries.append(entry)
                print(f"{entry['path']}: {entry['width']}×{entry['height']}, "
                      f"{entry['size_bytes']:,} bytes", flush=True)

        inventory = scratch / "inventory.json"
        inventory.write_text(json.dumps({"files": entries}, indent=2) + "\n", encoding="utf-8")
        for entry in entries:
            (scratch / entry["path"]).replace(OUTPUT / entry["path"])
        inventory.replace(OUTPUT / inventory.name)
    print(OUTPUT / "inventory.json")


if __name__ == "__main__":
    main()
