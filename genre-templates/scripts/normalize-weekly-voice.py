#!/usr/bin/env python3
"""Normalize the weekly roundup voice tracks while preserving their sample counts."""
import argparse
import json
import math
from pathlib import Path
import re
import subprocess
import tempfile

ROOT = Path(__file__).resolve().parents[1]
OUT_ROOT = ROOT.parent / "out"
PUBLIC = OUT_ROOT / "public"


def measure(path):
    result = subprocess.run(
        ["ffmpeg", "-hide_banner", "-i", str(path), "-af",
         "volumedetect,ebur128=peak=true:framelog=verbose", "-f", "null", "-"],
        check=True, capture_output=True, text=True,
    ).stderr
    mean, peak = [
        float(re.findall(rf"{key}_volume: ([-.0-9]+) dB", result)[-1])
        for key in ("mean", "max")
    ]
    samples = int(re.findall(r"n_samples: (\d+)", result)[-1])
    true_peak = float(re.findall(r"Peak:\s+([-.0-9]+) dBFS", result)[-1])
    result = subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_entries",
         "stream=sample_rate,channels:format=duration", "-of", "json", str(path)],
        text=True,
    )
    info = json.loads(result)
    stream = info["streams"][0]
    channels, rate = stream["channels"], int(stream["sample_rate"])
    decoded_seconds = samples / (channels * rate)
    container_seconds = float(info["format"]["duration"])
    return mean, peak, samples, true_peak, decoded_seconds, rate, channels, container_seconds


def encode(source, target, gain, ceiling):
    subprocess.run(
        ["ffmpeg", "-v", "error", "-y", "-i", str(source), "-af",
         f"volume={gain:.2f}dB,alimiter=limit={ceiling:.4f}:"
         "attack=2:release=24:level=false:latency=true",
         "-ar", "48000", "-codec:a", "libmp3lame", "-b:a", "192k", str(target)],
        check=True,
    )


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--project", required=True, help="project directory name under ../out/")
    args = parser.parse_args()
    audio_dir = PUBLIC / "audio" / args.project
    manifest_path = audio_dir / "manifest.json"
    project_manifest_path = OUT_ROOT / args.project / "audio-manifest.json"

    manifest = json.loads(manifest_path.read_text())
    if project_manifest_path.exists() and json.loads(project_manifest_path.read_text()) != manifest:
        raise ValueError("The public and project manifests differ")
    print("clip,mean_before,mean_after,peak_before,peak_after,true_peak_before,true_peak_after,samples,seconds_before,seconds_after")
    with tempfile.TemporaryDirectory(dir=audio_dir) as work:
        staged = []
        for segment in manifest["segments"]:
            source = PUBLIC / segment["path"]
            before = measure(source)
            mean, peak, samples, true_peak, seconds, rate, channels, container_seconds = before
            manifest_seconds = segment["durationSec"]
            # Earlier manifests measured the MP3 container, including padding.
            uses_decoded_duration = "subtitleAlignment" in segment
            expected_seconds = seconds if uses_decoded_duration else container_seconds
            if rate != 48000 or abs(expected_seconds - manifest_seconds) > 0.000001:
                raise ValueError(f"Unexpected source format or duration: {source.name}")
            target = Path(work) / source.name
            if -18 <= mean <= -15 and true_peak <= -1.5:
                after = before
            else:
                gain, ceiling = -16.3 - mean, 0.67
                for _ in range(8):
                    encode(source, target, gain, ceiling)
                    after = measure(target)
                    if -18 <= after[0] <= -15 and after[3] <= -1.5:
                        break
                    if after[3] > -1.5:
                        ceiling *= 0.92
                    gain += -16.8 - after[0]
                else:
                    raise ValueError(f"Unable to hit loudness and peak targets: {source.name} {after}")
                staged.append((target, source))
            (new_mean, new_peak, new_samples, new_true_peak, new_seconds, new_rate,
             new_channels, new_container_seconds) = after
            if (new_samples != samples or new_rate != rate or new_channels != channels or
                    math.ceil(manifest_seconds * manifest["fps"] - 1e-9) != segment["durationFrames"]):
                raise ValueError(f"Timing changed: {source.name}")
            if not uses_decoded_duration:
                if math.ceil(new_container_seconds * manifest["fps"]) != segment["durationFrames"]:
                    raise ValueError(f"Container frame count changed: {source.name}")
                segment["durationSec"] = new_container_seconds
            print(f'{segment["id"]},{mean},{new_mean},{peak},{new_peak},{true_peak},{new_true_peak},{samples},{seconds},{new_seconds}')
        manifest["totalDurationSec"] = round(sum(
            segment["durationSec"] for segment in manifest["segments"]
        ), 6)
        updated = json.dumps(manifest, ensure_ascii=False, indent=2) + "\n"
        # Validate all clips before publishing any replacement.
        for target, source in staged:
            target.replace(source)
        for path in (manifest_path, project_manifest_path):
            if path.exists() and updated != path.read_text():
                path.write_text(updated)


if __name__ == "__main__":
    main()
