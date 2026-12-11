import { z } from 'zod';
import rawContent from './content.json';

export const W51_PROJECT_IDS = ['unsloth', 'sellbird', 'langbot', 'fframes'] as const;
export type W51ProjectId = (typeof W51_PROJECT_IDS)[number];

const text = z.string().min(1);
const frame = z.number().int().nonnegative();
const positive = z.number().int().positive();
const imagePath = z.string().regex(/^media\/2026-w51-github-weekly\/(?:official|web)\/[\w-]+\.(?:png|jpe?g|webp)$/);
const imageSize = z.object({ width: positive, height: positive });
const percent = z.number().min(0).max(100);
const focusBox = z.object({
  left: percent, top: percent, width: percent.positive(), height: percent.positive(),
}).refine(({left, top, width, height}) => left + width <= 100 && top + height <= 100);

const project = z.object({
  id: z.enum(W51_PROJECT_IDS),
  rank: positive.max(W51_PROJECT_IDS.length),
  name: text,
  repo: z.string().regex(/^[\w.-]+\/[\w.-]+$/),
  stars: positive,
  weeklyGain: positive,
  forks: positive,
  language: text,
  license: text,
  url: z.url(),
  install: text,
  highlights: z.array(text).min(1),
  media: z.object({
    repoScreenshot: imagePath,
    repoSize: imageSize,
    starsFocus: focusBox,
    thumbnail: imagePath,
    images: z.record(text, imagePath),
    videos: z.record(text, imageSize.extend({
      src: z.string().regex(/^media\/2026-w51-github-weekly\/official\/[\w-]+\.mp4$/),
      durationInFrames: z.literal(360),
      sourceFps: z.literal(30),
    })),
  }),
});

const contentSchema = z.object({
  issue: z.literal('2026-w51-github-weekly'),
  snapshotDate: z.iso.date(),
  media: z.object({ trendingScreenshot: imagePath, trendingSize: imageSize }),
  projects: z.array(project).length(W51_PROJECT_IDS.length).refine(
    (projects) => projects.every((entry, index) =>
      entry.id === W51_PROJECT_IDS[index] && entry.rank === index + 1 &&
      (!index || projects[index - 1].weeklyGain > entry.weeklyGain)),
    'Projects must be in descending weekly rank',
  ),
});

export type W51Project = z.infer<typeof project>;
export const w51Content = contentSchema.parse(rawContent);
export const w51Projects = Object.fromEntries(
  w51Content.projects.map((entry) => [entry.id, entry]),
) as Record<W51ProjectId, W51Project>;

export const W51_SCENE_IDS = [
  '01-hook', '02-overview',
  '03-unsloth-rank', '04-unsloth-desktop', '05-unsloth-pain', '06-unsloth-models',
  '07-unsloth-agents', '08-unsloth-sandbox', '09-unsloth-train', '10-unsloth-export',
  '11-unsloth-install', '12-unsloth-value',
  '13-sellbird-rank', '14-sellbird-agent', '15-sellbird-approve', '16-sellbird-pipeline',
  '17-langbot-rank', '18-langbot-channels', '19-langbot-workflow', '20-langbot-start',
  '21-fframes-rank', '22-fframes-speed', '23-fframes-gallery', '24-fframes-skill',
  '25-recap', '26-install-demo', '27-signoff',
] as const;

const cue = z.object({
  text,
  startFrame: frame,
  endFrame: positive,
  startSec: z.number().nonnegative(),
  endSec: z.number().positive(),
});

const segment = z.object({
  id: z.enum(W51_SCENE_IDS),
  chapter: z.enum(['intro', ...W51_PROJECT_IDS, 'outro']),
  shape: z.string().regex(/^0[1-8]$/),
  visual: text,
  text,
  subtitles: z.array(text).min(1),
  path: z.string().regex(/^audio\/2026-w51-github-weekly\/[\w-]+\.mp3$/),
  durationSec: z.number().positive(),
  durationFrames: positive,
  startFrame: frame,
  subtitleTimeline: z.array(cue).min(1),
});

export type W51Segment = z.infer<typeof segment>;
export type W51SceneId = W51Segment['id'];

export const w51AudioManifestSchema = z.object({
  fps: z.literal(30),
  totalDurationSec: z.number().positive(),
  totalDurationFrames: positive,
  segments: z.array(segment).length(W51_SCENE_IDS.length),
}).refine(({segments, fps, totalDurationFrames, totalDurationSec}) => {
  let nextFrame = 0;
  let seconds = 0;
  for (const [index, entry] of segments.entries()) {
    const projectId = W51_PROJECT_IDS.find((id) => entry.id.slice(3).startsWith(`${id}-`));
    const chapter = index < 2 ? 'intro' : projectId ?? 'outro';
    if (entry.id !== W51_SCENE_IDS[index] || entry.chapter !== chapter ||
        entry.path !== `audio/2026-w51-github-weekly/${entry.id}.mp3` ||
        entry.startFrame !== nextFrame || Math.ceil(entry.durationSec * fps) !== entry.durationFrames ||
        entry.subtitleTimeline.length !== entry.subtitles.length) return false;

    for (const [cueIndex, caption] of entry.subtitleTimeline.entries()) {
      if (caption.text !== entry.subtitles[cueIndex] || caption.startFrame !== nextFrame ||
          caption.endFrame <= nextFrame || caption.endSec <= caption.startSec) return false;
      nextFrame = caption.endFrame;
    }
    if (nextFrame !== entry.startFrame + entry.durationFrames) return false;
    seconds += entry.durationSec;
  }
  return nextFrame === totalDurationFrames && Math.abs(seconds - totalDurationSec) < 0.0001;
}, 'The audio manifest, scene order and subtitle frame boundaries must agree');
