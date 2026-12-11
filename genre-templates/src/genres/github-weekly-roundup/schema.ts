import { z } from 'zod';
import rawContent from './content.json';

export const PROJECT_IDS = ['orca', 'strata', 'design', 'openui', 'archify'] as const;
export type ProjectId = (typeof PROJECT_IDS)[number];
const projectId = z.enum(PROJECT_IDS);
const positive = z.number().int().positive();
const text = z.string().min(1);
const imagePath = z.string().regex(/^(?:[\w-]+\/)*[\w.-]+\.(?:avif|gif|jpe?g|png|webp)$/i);
const videoPath = z.string().regex(/^(?:[\w-]+\/)*[\w.-]+\.(?:mp4|webm)$/i);
const imageSize = z.object({ width: positive, height: positive });
const percent = z.number().min(0).max(100);
const focusBox = z.object({
  left: percent, top: percent, width: percent.positive(), height: percent.positive(),
}).refine(({left, top, width, height}) => left + width <= 100 && top + height <= 100);

const projectMedia = z.object({
  repoScreenshot: imagePath,
  repoSize: imageSize,
  starsFocus: focusBox,
  thumbnail: imagePath,
  images: z.record(text, imagePath),
  videos: z.record(text, z.object({
    src: videoPath,
    durationInFrames: positive,
    sourceFps: z.number().positive(),
  })),
});

const project = z.object({
  id: projectId,
  rank: positive.max(5),
  featured: z.boolean(),
  name: text,
  repo: text,
  stars: positive,
  gain: positive,
  forks: positive,
  language: text.nullable(),
  license: text,
  summary: text,
  home: text,
  about: text,
  media: projectMedia,
});

export const contentSchema = z.object({
  issue: text,
  snapshotDate: z.iso.date(),
  media: z.object({
    trendingScreenshot: imagePath,
    trendingSize: imageSize,
  }),
  projects: z.array(project).length(5).refine(
    (projects) => projects.every((entry, index) =>
      entry.id === PROJECT_IDS[index] && entry.rank === index + 1 &&
      entry.featured === (index === 0) &&
      (!index || projects[index - 1].gain > entry.gain)),
    'Five projects must be in descending weekly rank with Orca as the featured project',
  ),
  orca: z.object({
    assistants: z.array(text).length(5),
    channels: z.array(text).length(3),
    platforms: z.array(text).length(3),
    download: text,
  }),
  strata: z.object({
    qwen: text, qwenVram: positive, qwenMacMemory: positive,
    inkling: text, inklingVram: positive,
    packs: z.array(z.object({ name: text, size: text, recommended: positive })).length(3),
    hardware: z.array(text).length(4),
    platforms: z.array(text).length(3),
  }),
  design: z.object({ count: positive, brands: z.array(text).length(6), file: text, buildFile: text }),
  openui: z.object({
    maxTokenSavings: positive.max(100),
    language: text,
    frameworks: z.array(text).length(6),
    command: text,
  }),
  archify: z.object({
    diagramCount: positive, styleCount: positive, installs: text, resolution: text,
    assistants: z.array(text).length(5), installPrompt: text,
  }),
});

export type Project = z.infer<typeof project>;
export type ProjectMedia = z.infer<typeof projectMedia>;
export type MediaFocusBox = z.infer<typeof focusBox>;
export const content = contentSchema.parse(rawContent);
export const projects = Object.fromEntries(content.projects.map((entry) => [entry.id, entry])) as Record<ProjectId, Project>;

export const SCENE_IDS = [
  '01-hook', '02-overview', '03-orca-rank', '04-orca-position', '05-orca-pain',
  '06-orca-agents', '07-orca-delegate', '08-orca-worktrees', '09-orca-bot',
  '10-orca-review', '11-orca-remote', '12-orca-get', '13-orca-value',
  '14-strata-rank', '15-strata-qwen', '16-strata-inkling', '17-strata-tools',
  '18-design-rank', '19-design-catalog', '20-design-copy', '21-design-ui',
  '22-openui-rank', '23-openui-tokens', '24-openui-stream', '25-openui-start',
  '26-archify-rank', '27-archify-map', '28-archify-types', '29-archify-installs',
  '30-recap', '31-install-demo', '32-signoff',
] as const;

const cue = z.object({
  text: text.max(44),
  startFrame: z.number().int().nonnegative(),
  endFrame: positive,
  startSec: z.number().nonnegative(),
  endSec: z.number().positive(),
});
const segment = z.object({
  id: z.enum(SCENE_IDS),
  chapter: z.enum(['intro', ...PROJECT_IDS, 'outro']),
  shape: z.string().regex(/^0[1-8]$/),
  visual: text,
  text,
  subtitles: z.array(text).min(1),
  path: z.string().regex(/^audio\/[\w-]+\/[\w-]+\.mp3$/),
  durationSec: z.number().positive(),
  durationFrames: positive,
  startFrame: z.number().int().nonnegative(),
  subtitleTimeline: z.array(cue).min(1),
});
export type Segment = z.infer<typeof segment>;
export type SceneId = Segment['id'];

export const audioManifestSchema = z.object({
  fps: z.literal(30),
  totalDurationSec: z.number().positive(),
  totalDurationFrames: positive,
  segments: z.array(segment).length(SCENE_IDS.length),
}).refine(({segments, fps, totalDurationFrames, totalDurationSec}) => {
  let nextFrame = 0;
  let seconds = 0;
  for (const [index, entry] of segments.entries()) {
    if (entry.id !== SCENE_IDS[index] || !entry.path.endsWith('/' + entry.id + '.mp3') ||
        entry.startFrame !== nextFrame || Math.ceil(entry.durationSec * fps) !== entry.durationFrames ||
        entry.subtitleTimeline.length !== entry.subtitles.length) return false;
    const chapter = index < 2 ? 'intro' : index >= 29 ? 'outro'
      : PROJECT_IDS[[13, 17, 21, 25].filter((start) => index >= start).length];
    if (chapter !== entry.chapter) return false;
    for (const [cueIndex, caption] of entry.subtitleTimeline.entries()) {
      if (caption.startFrame !== nextFrame || caption.endFrame <= nextFrame ||
          caption.text !== entry.subtitles[cueIndex]) return false;
      nextFrame = caption.endFrame;
    }
    if (nextFrame !== entry.startFrame + entry.durationFrames) return false;
    seconds += entry.durationSec;
  }
  return nextFrame === totalDurationFrames && Math.abs(seconds - totalDurationSec) < 0.0001;
}, 'The audio manifest, scene order and subtitle frame boundaries must agree');
