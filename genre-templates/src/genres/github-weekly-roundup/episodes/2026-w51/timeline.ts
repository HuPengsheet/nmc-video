import rawAudio from '../../../../../projects/2026-w51-github-weekly/audio-manifest.json';
import type { PacedSegmentBase } from '../../scenes/SceneKit';
import { w51AudioManifestSchema, type W51SceneId, type W51Segment } from './schema';

export const w51AudioManifest = w51AudioManifestSchema.parse(rawAudio);
export type W51PacedSegment = W51Segment & PacedSegmentBase;

const chapterStarts = new Set<W51SceneId>([
  '03-unsloth-rank', '13-sellbird-rank', '17-langbot-rank', '21-fframes-rank', '25-recap',
]);

const buildPacedSegments = (): W51PacedSegment[] => {
  const { fps, segments } = w51AudioManifest;
  let nextStart = 0;
  return segments.map((raw) => {
    const isChapterStart = chapterStarts.has(raw.id);
    const audioOffsetFrames = isChapterStart ? 14 : raw.id === '01-hook' || raw.id === '27-signoff' ? 8 : 6;
    const postHoldFrames = isChapterStart ? 12 : raw.id === '27-signoff' ? 30 : 10;
    const startFrame = nextStart;
    const durationFrames = audioOffsetFrames + raw.durationFrames + postHoldFrames;
    nextStart += durationFrames;

    const localSubtitles = raw.subtitleTimeline.map((cue) => ({
      text: cue.text,
      startFrame: cue.startFrame - raw.startFrame + audioOffsetFrames,
      endFrame: cue.endFrame - raw.startFrame + audioOffsetFrames,
    }));
    const subtitleTimeline = localSubtitles.map((cue) => ({
      text: cue.text,
      startFrame: startFrame + cue.startFrame,
      endFrame: startFrame + cue.endFrame,
      startSec: (startFrame + cue.startFrame) / fps,
      endSec: (startFrame + cue.endFrame) / fps,
    }));

    return {
      ...raw, startFrame, durationFrames, durationSec: durationFrames / fps,
      audioOffsetFrames, audioDurationFrames: raw.durationFrames, postHoldFrames, isChapterStart,
      subtitleTimeline, localSubtitles,
    };
  });
};

export const W51_SEGMENTS = buildPacedSegments();
export const W51_TOTAL_FRAMES = W51_SEGMENTS.reduce((total, {durationFrames}) => total + durationFrames, 0);

const sounds = {
  whoosh: { volume: 0.25, duration: 9 },
  pop: { volume: 0.20, duration: 5 },
  tick: { volume: 0.18, duration: 4 },
  chime: { volume: 0.24, duration: 12 },
} as const;

type Sound = keyof typeof sounds;
type Cue = [offset: number, sound: Sound];

// Offsets follow the spoken beats in the audio manifest, before the shot lead-in.
const sceneCues: Record<W51SceneId, Cue[]> = {
  '01-hook': [[48, 'chime']],
  '02-overview': [[14, 'pop'], [122, 'pop']],
  '03-unsloth-rank': [[0, 'whoosh'], [90, 'chime']],
  '04-unsloth-desktop': [[131, 'tick']],
  '05-unsloth-pain': [[52, 'tick'], [104, 'pop']],
  '06-unsloth-models': [[20, 'pop'], [170, 'tick']],
  '07-unsloth-agents': [[53, 'pop'], [154, 'tick']],
  '08-unsloth-sandbox': [[65, 'pop'], [166, 'tick']],
  '09-unsloth-train': [[18, 'chime'], [64, 'pop']],
  '10-unsloth-export': [[30, 'pop'], [74, 'tick']],
  '11-unsloth-install': [[47, 'tick']],
  '12-unsloth-value': [[57, 'pop'], [121, 'pop'], [175, 'tick']],
  '13-sellbird-rank': [[0, 'whoosh'], [52, 'chime']],
  '14-sellbird-agent': [[47, 'tick'], [185, 'pop']],
  '15-sellbird-approve': [[97, 'pop']],
  '16-sellbird-pipeline': [[65, 'tick'], [122, 'pop'], [187, 'tick']],
  '17-langbot-rank': [[0, 'whoosh'], [46, 'chime']],
  '18-langbot-channels': [[17, 'pop'], [98, 'pop']],
  '19-langbot-workflow': [[57, 'pop'], [115, 'tick']],
  '20-langbot-start': [[58, 'tick'], [125, 'pop']],
  '21-fframes-rank': [[0, 'whoosh'], [43, 'chime']],
  '22-fframes-speed': [[89, 'chime']],
  '23-fframes-gallery': [[44, 'pop'], [105, 'tick']],
  '24-fframes-skill': [[62, 'pop'], [161, 'tick']],
  '25-recap': [[0, 'whoosh'], [45, 'tick'], [131, 'tick']],
  '26-install-demo': [[59, 'tick'], [120, 'pop']],
  '27-signoff': [[51, 'pop']],
};

export const W51_SFX = W51_SEGMENTS.flatMap((segment) =>
  sceneCues[segment.id].map(([offset, sound]) => {
    const localFrame = segment.isChapterStart && sound === 'whoosh' ? 2 : offset + segment.audioOffsetFrames;
    const from = Math.min(localFrame, segment.durationFrames - 2);
    return {
      frame: segment.startFrame + from,
      path: `audio/common/sfx/${sound}.wav`,
      volume: sounds[sound].volume,
      duration: Math.min(sounds[sound].duration, segment.durationFrames - from),
    };
  }),
);
