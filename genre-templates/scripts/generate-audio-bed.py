#!/usr/bin/env python3
"""Synthesize a 40-second looping music bed and four short UI sound effects."""

from array import array
import math
from pathlib import Path
import random
import subprocess
import sys
import tempfile
import wave


ROOT = Path(__file__).resolve().parents[2] / "out" / "public" / "audio" / "common"
RATE = 48000
BEAT = 60 / 96
LOOP_SECONDS = 40
TAU = math.tau


def tone(freq, t):
    return math.sin(TAU * freq * t)


def note_frequency(note):
    return 440 * 2 ** ((note - 69) / 12)


def edge_envelope(t, duration, attack, release):
    fade = min(1, t / attack, (duration - t) / release)
    return 0.5 - 0.5 * math.cos(math.pi * fade)


def electric_piano(freq, t, duration):
    edge = edge_envelope(t, duration, 0.016, 0.12)
    body = (tone(freq, t) + 0.20 * tone(2.005 * freq, t)
            + 0.065 * tone(3 * freq, t) * math.exp(-t / 0.14))
    return edge * body * math.exp(-t / 0.48)


def kick(t, duration):
    phase = TAU * (47 * t + 58 * 0.029 * (1 - math.exp(-t / 0.029)))
    return edge_envelope(t, duration, 0.006, 0.035) * math.sin(phase) * math.exp(-t / 0.065)


def bass(freq, t, duration):
    return edge_envelope(t, duration, 0.014, 0.11) * (
        tone(freq, t) + 0.13 * tone(freq * 2, t)
    ) * math.exp(-t / 0.35)


def percussion(t, duration):
    body = (0.47 * tone(262, t) + 0.26 * tone(681, t)
            + 0.19 * tone(1067, t) + 0.08 * tone(1733, t))
    return edge_envelope(t, duration, 0.005, 0.02) * body * math.exp(-t / 0.033)


def offbeat(t, duration):
    body = (0.48 * tone(977, t) + 0.32 * tone(1391, t) + 0.2 * tone(2111, t))
    return edge_envelope(t, duration, 0.006, 0.018) * body * math.exp(-t / 0.028)


def mix_note(left, right, start, length, velocity, pan, voice):
    offset = round(start * RATE)
    count = round(length * RATE)
    angle = (pan + 1) * math.pi / 4
    gain_left = velocity * math.cos(angle)
    gain_right = velocity * math.sin(angle)
    for index in range(count):
        frame = (offset + index) % len(left)
        value = voice(index / RATE, length)
        left[frame] += value * gain_left
        right[frame] += value * gain_right


def make_music():
    frames = RATE * LOOP_SECONDS
    left = array("f", [0]) * frames
    right = array("f", [0]) * frames
    # Dmaj9, Bm7, Gmaj7 and A6 keep the loop light without a prominent melody.
    harmony = (
        (38, (54, 57, 61, 64)),
        (35, (54, 57, 59, 62)),
        (31, (50, 54, 59, 62)),
        (33, (52, 54, 57, 61)),
    )
    for bar in range(16):
        start = bar * 4 * BEAT
        root, voicing = harmony[bar % len(harmony)]
        for chord_beat, strength in ((0, 0.112), (1.5, 0.071), (2.75, 0.092)):
            for index, pitch in enumerate(voicing):
                freq = note_frequency(pitch)
                offset = start + chord_beat * BEAT + index * 0.011
                pan = (-0.28, 0.16, -0.13, 0.32)[index]
                mix_note(left, right, offset, 0.96, strength, pan,
                         lambda t, duration: electric_piano(freq, t, duration))
        for pulse, pitch, gain in ((0, root, 0.22), (2, root, 0.18), (3.5, root + 12, 0.08)):
            freq = note_frequency(pitch)
            mix_note(left, right, start + pulse * BEAT, 0.50, gain, 0,
                     lambda t, duration: bass(freq, t, duration))
        for beat in (0, 2, 3.5):
            mix_note(left, right, start + beat * BEAT, 0.23, 0.23 if beat == 0 else 0.16, 0, kick)
        for beat in (1, 3):
            mix_note(left, right, start + beat * BEAT, 0.13, 0.11, 0.12, percussion)
        for beat in (0.5, 1.5, 2.5, 3.5):
            mix_note(left, right, start + beat * BEAT, 0.10, 0.04, -0.20, offbeat)
    return left, right


def make_effect(name, duration):
    rng = random.Random(23)
    filtered = 0
    values = array("f")
    for index in range(round(RATE * duration)):
        t = index / RATE
        if name == "pop":
            phase = TAU * (200 * t + 350 * 0.031 * (1 - math.exp(-t / 0.031)))
            value = (math.sin(phase) + 0.15 * math.sin(2 * phase)) * math.exp(-t / 0.048)
        elif name == "whoosh":
            filtered += 0.105 * (rng.uniform(-1, 1) - filtered)
            shape = math.sin(math.pi * t / duration) ** 2
            value = (1.3 * filtered + 0.06 * tone(360 + 450 * t / duration, t)) * shape
        elif name == "tick":
            value = (tone(910, t) + 0.27 * tone(1430, t)) * math.exp(-t / 0.024)
        else:
            second = max(0, t - 0.075)
            value = tone(523.25, t) * math.exp(-t / 0.105)
            value += 0.58 * tone(783.99, second) * math.exp(-second / 0.14)
        values.append(value * edge_envelope(t, duration, 0.005, 0.045))
    return values


def write_wave(path, channels, peak):
    scale = 32767 * peak / max(max(map(abs, channel)) for channel in channels)
    samples = array("h", (round(value * scale) for frame in zip(*channels) for value in frame))
    if sys.byteorder != "little":
        samples.byteswap()
    with wave.open(str(path), "wb") as output:
        output.setnchannels(len(channels))
        output.setsampwidth(2)
        output.setframerate(RATE)
        output.writeframes(samples.tobytes())


def main():
    sfx = ROOT / "sfx"
    sfx.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=ROOT) as temp:
        wav_path = Path(temp) / "bgm.wav"
        mp3_path = Path(temp) / "bgm-upbeat-clean.mp3"
        write_wave(wav_path, make_music(), peak=0.68)
        subprocess.run(
            ["ffmpeg", "-v", "error", "-i", str(wav_path),
             "-c:a", "libmp3lame", "-b:a", "192k", str(mp3_path)],
            check=True,
        )
        mp3_path.replace(ROOT / mp3_path.name)
        for name, duration, peak in (
            ("pop", 0.16, 0.46),
            ("whoosh", 0.29, 0.35),
            ("tick", 0.11, 0.36),
            ("chime", 0.39, 0.42),
        ):
            effect = Path(temp) / f"{name}.wav"
            write_wave(effect, (make_effect(name, duration),), peak)
            effect.replace(sfx / effect.name)
    print(f"Generated the music loop and four effects in {ROOT}")


if __name__ == "__main__":
    main()
