#!/usr/bin/env python3
# /// script
# requires-python = ">=3.9"
# dependencies = ["Pillow>=10"]
# ///
"""Fetch and verify the official GitHub Weekly stills and Remotion clips."""

import argparse
import json
import shutil
import subprocess
import tempfile
import time
from concurrent.futures import ThreadPoolExecutor
from dataclasses import dataclass
from fractions import Fraction
from pathlib import Path
from typing import Optional
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

from PIL import Image


ROOT = Path(__file__).resolve().parents[1]
REPO_ROOT = ROOT.parent
DEFAULT_OUTPUT = REPO_ROOT / "out/public/media/2026-w50-github-weekly/official"
RAW_GITHUB = "https://raw.githubusercontent.com"
FPS = 30
ORCA = "stablyai/orca"
ORCA_FEATURES = "docs/assets/readme-features"
STRATA = "Niko1221/Strata"
OPENUI = "thesysdev/openui"
ARCHIFY = "tt-a1i/archify"


@dataclass(frozen=True)
class Asset:
    repository: str
    source: str
    output: str
    optional: bool = False
    poster: Optional[str] = None
    limit_seconds: Optional[int] = None
    frame: Optional[str] = None
    frame_at_ms: int = 0

    @property
    def url(self):
        return f"{RAW_GITHUB}/{self.repository}/HEAD/{self.source}"


ASSETS = (
    Asset(ORCA, "docs/assets/readme-hero.jpg", "orca-hero.jpg"),
    Asset(ORCA, f"{ORCA_FEATURES}/orchestration.poster.jpg", "orca-orchestration.jpg"),
    Asset(ORCA, f"{ORCA_FEATURES}/orchestration.webp", "orca-orchestration.mp4",
          poster="orca-orchestration.jpg"),
    Asset(ORCA, f"{ORCA_FEATURES}/bots.poster.jpg", "orca-bots.jpg"),
    Asset(ORCA, f"{ORCA_FEATURES}/bots.webp", "orca-bots.mp4", poster="orca-bots.jpg"),
    Asset(ORCA, f"{ORCA_FEATURES}/github-linear-tasks.poster.jpg", "orca-linear-pr.jpg"),
    Asset(ORCA, f"{ORCA_FEATURES}/github-linear-tasks.webp", "orca-linear-pr.mp4",
          poster="orca-linear-pr.jpg"),
    Asset(ORCA, f"{ORCA_FEATURES}/annotate-ai-diffs.poster.jpg", "orca-diffs.jpg"),
    Asset(ORCA, f"{ORCA_FEATURES}/mobile-companion.poster.jpg", "orca-mobile.jpg"),
    Asset(ORCA, f"{ORCA_FEATURES}/mobile-companion.webp", "orca-mobile.mp4",
          poster="orca-mobile.jpg"),
    Asset(ORCA, f"{ORCA_FEATURES}/chat-or-terminal.poster.jpg", "orca-chat-terminal.jpg"),
    Asset(ORCA, f"{ORCA_FEATURES}/orca-cli.poster.jpg", "orca-cli.jpg"),
    Asset(ORCA, f"{ORCA_FEATURES}/remote.poster.jpg", "orca-remote.jpg", optional=True),
    Asset(ORCA, f"{ORCA_FEATURES}/remote.webp", "orca-remote.mp4", optional=True,
          poster="orca-remote.jpg"),
    Asset(STRATA, "docs/media/app-chat.png", "strata-app-chat.png"),
    Asset(STRATA, "docs/media/terminal-monitor.png", "strata-terminal-monitor.png"),
    Asset(STRATA, "docs/media/runpagoda.png", "strata-runpagoda.png"),
    Asset(STRATA, "docs/media/pagoda-preview.webp", "strata-preview.mp4",
          limit_seconds=8, frame="strata-preview.png", frame_at_ms=6000),
    Asset(OPENUI, "assets/banner.png", "openui-banner.png"),
    Asset(OPENUI, "assets/demo.gif", "openui-demo.mp4",
          frame="openui-demo-frame.png", frame_at_ms=12000),
    Asset(ARCHIFY, "docs/assets/archify-readme-hero.png", "archify-hero.png"),
    Asset(ARCHIFY, "docs/assets/archify-architecture.png", "archify-architecture.png"),
    Asset(ARCHIFY, "docs/assets/archify-dataflow.png", "archify-dataflow.png"),
    Asset(ARCHIFY, "docs/assets/archify-sequence.png", "archify-sequence.png"),
    Asset(ARCHIFY, "docs/assets/archify-erd.png", "archify-erd.png"),
    Asset(ARCHIFY, "docs/assets/archify-class.png", "archify-class.png"),
    Asset(ARCHIFY, "docs/assets/archify-lifecycle.png", "archify-lifecycle.png"),
    Asset(ARCHIFY, "docs/assets/archify-demo-lens.png", "archify-demo-lens.png"),
    Asset(ARCHIFY, "docs/assets/archify-live-proof.gif", "archify-live-proof.mp4"),
)

IMAGE_CODECS = {".jpg": "mjpeg", ".png": "png"}
ANIMATION_FORMATS = {".webp": "WEBP", ".gif": "GIF"}


def download(url, destination):
    request = Request(url, headers={"User-Agent": "github-weekly-media-fetcher"})
    for attempt in range(3):
        try:
            with urlopen(request, timeout=30) as response, destination.open("wb") as output:
                shutil.copyfileobj(response, output)
            if not destination.stat().st_size:
                raise ValueError("empty response")
            return
        except HTTPError as error:
            if attempt == 2 or (error.code != 429 and error.code < 500):
                raise
        except (URLError, TimeoutError, ConnectionError):
            if attempt == 2:
                raise
        time.sleep(2 ** attempt)


def probe(path, asset):
    is_video = path.suffix == ".mp4"
    command = ["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json"]
    if is_video:
        command.append("-count_frames")
    result = subprocess.run(
        [*command, str(path)], capture_output=True, text=True, check=True,
    )
    info = json.loads(result.stdout)
    if len(info.get("streams", ())) != 1 or result.stderr.strip():
        raise ValueError(f"expected one clean video stream: {result.stderr.strip()}")
    stream = info["streams"][0]
    width, height = stream["width"], stream["height"]
    size = path.stat().st_size
    if stream["codec_type"] != "video" or min(width, height, size) <= 0:
        raise ValueError("invalid visual dimensions or file size")
    if int(info["format"]["size"]) != size:
        raise ValueError("ffprobe file size disagrees with the file on disk")

    entry = {
        "path": path.name,
        "repository": asset.repository,
        "source_url": asset.url,
        "width": width,
        "height": height,
        "duration_seconds": None,
        "size_bytes": size,
        "codec": stream["codec_name"],
    }
    if not is_video:
        if stream["codec_name"] != IMAGE_CODECS[path.suffix]:
            raise ValueError(f"expected a genuine {path.suffix} image")
        with Image.open(path) as image:
            image.load()
        return entry

    duration = float(stream["duration"])
    frame_count = int(stream["nb_read_frames"])
    if (
        stream["codec_name"] != "h264"
        or stream["pix_fmt"] != "yuv420p"
        or width % 2 or height % 2
        or Fraction(stream["avg_frame_rate"]) != FPS
        or Fraction(stream["r_frame_rate"]) != FPS
        or frame_count <= 15
        or abs(duration - frame_count / FPS) > 0.00001
    ):
        raise ValueError(f"invalid 30 fps H.264 stream: {stream}")
    entry.update(
        duration_seconds=duration,
        frame_count=frame_count,
        fps=FPS,
        pixel_format=stream["pix_fmt"],
        audio_streams=0,
    )
    return entry


def transcode(source, asset, output):
    destination = output / asset.output
    representative = None
    representative_at = None
    first_frame = None
    motion = False
    elapsed_ms = 0
    written = 0
    limit_ms = asset.limit_seconds * 1000 if asset.limit_seconds else None

    with Image.open(source) as animation:
        if animation.format != ANIMATION_FORMATS[source.suffix]:
            raise ValueError(f"expected a genuine {source.suffix} animation")
        source_frames = animation.n_frames
        if source_frames < 2:
            raise ValueError(f"source has only {source_frames} frame")
        width, height = animation.size
        command = [
            "ffmpeg", "-hide_banner", "-loglevel", "error", "-y",
            "-f", "rawvideo", "-pixel_format", "rgb24", "-video_size", f"{width}x{height}",
            "-framerate", str(FPS), "-i", "pipe:0", "-an",
            "-vf", "scale=trunc(iw/2)*2:trunc(ih/2)*2:flags=lanczos:out_color_matrix=bt709",
            "-c:v", "libx264", "-preset", "fast", "-crf", "16", "-pix_fmt", "yuv420p",
            "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
            "-movflags", "+faststart", str(destination),
        ]
        with subprocess.Popen(command, stdin=subprocess.PIPE) as encoder:
            with encoder.stdin as pipe:
                for index in range(source_frames):
                    animation.seek(index)
                    animation.load()
                    frame_start_ms = elapsed_ms
                    # Pillow exposes WebP frame timing after load(). A source
                    # without a display duration gets the common 100 ms hold.
                    elapsed_ms += animation.info.get("duration", 0) or 100
                    if limit_ms is not None:
                        elapsed_ms = min(elapsed_ms, limit_ms)
                    # Quantize cumulative timestamps to avoid drift when source
                    # frame durations do not divide evenly into 30 fps.
                    target = (elapsed_ms * FPS + 500) // 1000
                    if target > written:
                        frame = animation.convert("RGB")
                        pixels = frame.tobytes()
                        if not motion:
                            if first_frame is None:
                                first_frame = pixels
                            elif pixels != first_frame:
                                motion = True
                                first_frame = None
                        if asset.frame and (
                            representative is None or frame_start_ms <= asset.frame_at_ms
                        ):
                            representative = frame
                            representative_at = frame_start_ms / 1000
                        for _ in range(written, target):
                            pipe.write(pixels)
                        written = target
                    if elapsed_ms == limit_ms:
                        break
            if encoder.wait():
                raise ValueError("ffmpeg could not encode the animation")

    if not motion:
        raise ValueError("source has no visible frame changes in the exported interval")
    clip = probe(destination, asset)
    if clip["frame_count"] != written or (clip["width"], clip["height"]) != (
        width // 2 * 2, height // 2 * 2,
    ):
        raise ValueError("encoded dimensions or frame count disagrees with the source timeline")
    clip["source_frame_count"] = source_frames
    entries = [clip]
    if asset.frame:
        still = output / asset.frame
        representative.save(still)
        entry = probe(still, asset)
        entry["source_frame_time_seconds"] = representative_at
        entries.append(entry)
    return entries


def fetch(asset, scratch):
    output = scratch / "verified"
    destination = output / asset.output
    is_video = destination.suffix == ".mp4"
    source = scratch / f"{destination.stem}{Path(asset.source).suffix}" if is_video else destination
    download(asset.url, source)
    try:
        return transcode(source, asset, output) if is_video else [probe(destination, asset)]
    except subprocess.CalledProcessError as error:
        raise ValueError(error.stderr.strip() or str(error)) from error


def main():
    parser = argparse.ArgumentParser(description=__doc__, epilog=(
        "Run with uv run scripts/fetch-repo-media.py or with Python and Pillow installed. "
        "ffmpeg with libx264 and ffprobe must be on PATH."
    ))
    parser.add_argument("--output-dir", type=Path, default=DEFAULT_OUTPUT)
    args = parser.parse_args()
    for executable in ("ffmpeg", "ffprobe"):
        if shutil.which(executable) is None:
            parser.error(f"{executable} is required on PATH")

    output = args.output_dir.resolve()
    output.mkdir(parents=True, exist_ok=True)
    files = []
    unavailable = []
    with tempfile.TemporaryDirectory(prefix=".fetch-repo-media-", dir=output) as directory:
        scratch = Path(directory)
        (scratch / "verified").mkdir()
        with ThreadPoolExecutor(max_workers=4) as pool:
            pending = [(asset, pool.submit(fetch, asset, scratch)) for asset in ASSETS]
            for asset, future in pending:
                try:
                    entries = future.result()
                except (OSError, ValueError, KeyError) as error:
                    unavailable.append({
                        "path": asset.output,
                        "source_url": asset.url,
                        "optional": asset.optional,
                        "poster": asset.poster,
                        "reason": str(error),
                    })
                    print(f"{asset.output}: {error}", flush=True)
                    continue
                for entry in entries:
                    (scratch / "verified" / entry["path"]).replace(output / entry["path"])
                    files.append(entry)
                    duration = entry["duration_seconds"]
                    timing = f" {duration:.3f}s, {entry['frame_count']} frames" if duration else ""
                    print(f"{entry['path']}: {entry['width']}×{entry['height']}{timing}", flush=True)
        inventory = scratch / "inventory.json"
        inventory.write_text(
            json.dumps({"files": files, "unavailable": unavailable}, indent=2) + "\n",
            encoding="utf-8",
        )
        inventory.replace(output / inventory.name)
    return int(any(not asset["optional"] for asset in unavailable))


if __name__ == "__main__":
    raise SystemExit(main())
