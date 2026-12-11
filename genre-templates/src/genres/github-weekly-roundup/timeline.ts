import rawAudio from '../../../projects/2026-w50-github-weekly/audio-manifest.json';
import { audioManifestSchema, type SceneId, type Segment } from './schema';

export const audioManifest = audioManifestSchema.parse(rawAudio);

export type PacedSegment = Segment & {
  audioOffsetFrames: number;
  audioDurationFrames: number;
  postHoldFrames: number;
  isChapterStart: boolean;
  /** Shot-local cues with an exclusive end frame. */
  localSubtitles: Pick<Segment['subtitleTimeline'][number], 'text' | 'startFrame' | 'endFrame'>[];
};

const chapterStarts = new Set<SceneId>([
  '03-orca-rank', '14-strata-rank', '18-design-rank', '22-openui-rank', '26-archify-rank', '30-recap',
]);

const buildPacedSegments = (): PacedSegment[] => {
  const { fps, segments } = audioManifest;
  let nextStart = 0;
  return segments.map((raw) => {
    const isChapterStart = chapterStarts.has(raw.id);
    const audioOffsetFrames = isChapterStart ? 14 : raw.id === '01-hook' || raw.id === '32-signoff' ? 8 : 6;
    const postHoldFrames = isChapterStart ? 12 : raw.id === '32-signoff' ? 30 : 10;
    const startFrame = nextStart;
    const durationFrames = audioOffsetFrames + raw.durationFrames + postHoldFrames;
    nextStart += durationFrames;

    const localSubtitles = raw.subtitleTimeline.map(({text, startFrame, endFrame}) => ({
      text,
      startFrame: startFrame - raw.startFrame + audioOffsetFrames,
      endFrame: endFrame - raw.startFrame + audioOffsetFrames,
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

export const PACED_SEGMENTS = buildPacedSegments();
export const SEGMENTS = PACED_SEGMENTS;
export const TOTAL_FRAMES = PACED_SEGMENTS.reduce((total, {durationFrames}) => total + durationFrames, 0);

const sounds = {
  whoosh: { volume: 0.25, duration: 9 },
  pop: { volume: 0.20, duration: 5 },
  tick: { volume: 0.18, duration: 4 },
  chime: { volume: 0.24, duration: 12 },
} as const;

type Sound = keyof typeof sounds;
type Cue = [offset: number, sound: Sound];
const sceneCues: Record<SceneId, Cue[]> = {
  '01-hook': [[54, 'chime']],
  '02-overview': [[12, 'pop'], [49, 'pop'], [86, 'pop'], [123, 'pop'], [160, 'pop']],
  '03-orca-rank': [[0, 'whoosh'], [82, 'chime']],
  '04-orca-position': [[28, 'pop'], [76, 'tick']],
  '05-orca-pain': [[56, 'tick']],
  '06-orca-agents': [[23, 'pop'], [83, 'tick']],
  '07-orca-delegate': [[43, 'pop'], [65, 'pop'], [87, 'pop']],
  '08-orca-worktrees': [[21, 'pop'], [92, 'tick'], [162, 'tick'], [201, 'tick']],
  '09-orca-bot': [[44, 'pop'], [92, 'tick'], [126, 'pop']],
  '10-orca-review': [[52, 'pop'], [109, 'tick']],
  '11-orca-remote': [[56, 'whoosh'], [114, 'pop'], [142, 'tick']],
  '12-orca-get': [[26, 'pop'], [86, 'tick']],
  '13-orca-value': [[18, 'pop'], [54, 'pop'], [92, 'tick']],
  '14-strata-rank': [[0, 'whoosh'], [82, 'chime']],
  '15-strata-qwen': [[22, 'chime'], [55, 'pop']],
  '16-strata-inkling': [[30, 'chime'], [77, 'pop']],
  '17-strata-tools': [[35, 'pop'], [86, 'tick']],
  '18-design-rank': [[0, 'whoosh'], [82, 'chime']],
  '19-design-catalog': [[22, 'chime'], [71, 'pop']],
  '20-design-copy': [[65, 'pop'], [92, 'tick']],
  '21-design-ui': [[43, 'tick'], [93, 'pop']],
  '22-openui-rank': [[0, 'whoosh'], [82, 'chime']],
  '23-openui-tokens': [[62, 'chime']],
  '24-openui-stream': [[50, 'pop'], [105, 'tick']],
  '25-openui-start': [[68, 'tick'], [90, 'pop']],
  '26-archify-rank': [[0, 'whoosh'], [82, 'chime']],
  '27-archify-map': [[61, 'tick'], [89, 'pop']],
  '28-archify-types': [[24, 'pop'], [92, 'tick']],
  '29-archify-installs': [[25, 'chime'], [78, 'tick']],
  '30-recap': [[10, 'pop'], [27, 'tick'], [63, 'tick'], [103, 'tick'], [140, 'tick']],
  '31-install-demo': [[43, 'pop'], [134, 'tick']],
  '32-signoff': [[23, 'pop']],
};

export const SFX = SEGMENTS.flatMap((segment) =>
  sceneCues[segment.id].map(([offset, sound]) => {
    const localFrame = offset === 0 && sound === 'whoosh' ? 2 : offset + segment.audioOffsetFrames;
    return {
      frame: segment.startFrame + Math.min(localFrame, segment.durationFrames - 2),
      path: 'audio/common/sfx/' + sound + '.wav',
      ...sounds[sound],
    };
  }),
);
