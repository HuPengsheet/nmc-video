import { z } from 'zod';
import rawContent from './content.json';

const positive = z.number().int().positive();
const nonNegative = z.number().int().nonnegative();
const text = z.string().min(1);
const percent = z.number().min(0).max(100);

export const focusBoxSchema = z
  .object({
    left: percent,
    top: percent,
    width: percent.positive(),
    height: percent.positive(),
  })
  .refine(
    ({ left, top, width, height }) => left + width <= 100 && top + height <= 100,
    'Focus box must stay within 0–100%',
  );

export type MediaFocusBox = z.infer<typeof focusBoxSchema>;

const imageSizeSchema = z.object({ width: positive, height: positive });

const mediaAssetSchema = z.discriminatedUnion('kind', [
  z.object({
    kind: z.literal('image'),
    src: text,
    alt: z.string().optional(),
    sourceLabel: z.string().optional(),
    badge: z.string().optional(),
  }),
  z.object({
    kind: z.literal('video'),
    src: text,
    durationInFrames: positive,
    sourceFps: z.number().positive().default(30),
    startFrom: nonNegative.optional(),
    playbackRate: z.number().positive().optional(),
    loop: z.boolean().optional(),
    sourceLabel: z.string().optional(),
    badge: z.string().optional(),
  }),
]);

export type MediaAsset = z.infer<typeof mediaAssetSchema>;

const projectSchema = z.object({
  id: text,
  rank: positive,
  featured: z.boolean().default(false),
  name: text,
  repo: text,
  icon: z.string().optional(),
  stars: nonNegative,
  gain: nonNegative,
  forks: nonNegative.optional(),
  language: z.string().nullable().optional(),
  license: z.string().optional(),
  summary: text,
  home: z.string().optional(),
  install: z.string().optional(),
  tags: z.array(text).default([]),
  media: z
    .object({
      repoScreenshot: text.optional(),
      repoSize: imageSizeSchema.optional(),
      starsFocus: focusBoxSchema.optional(),
      thumbnail: text.optional(),
    })
    .optional(),
});

export type Project = z.infer<typeof projectSchema>;

const subtitleCueSchema = z.object({
  text,
  startFrame: nonNegative,
  endFrame: positive,
});

export type SubtitleCue = z.infer<typeof subtitleCueSchema>;

const sfxCueSchema = z.object({
  at: nonNegative,
  sound: z.enum(['whoosh', 'pop', 'tick', 'chime']),
});

const shotAudioSchema = z.object({
  src: text,
  offsetFrames: nonNegative.default(0),
  durationFrames: positive.optional(),
});

const shotBase = {
  id: text,
  chapter: text,
  frames: positive,
  audio: shotAudioSchema.optional(),
  subtitles: z.array(subtitleCueSchema).default([]),
  sfx: z.array(sfxCueSchema).default([]),
};

const shotSchema = z.discriminatedUnion('kind', [
  z.object({
    ...shotBase,
    kind: z.literal('hook'),
    kicker: text,
    headline: text,
    detail: z.string().optional(),
    highlightNumber: z.string().optional(),
    highlightLabel: z.string().optional(),
  }),
  z.object({
    ...shotBase,
    kind: z.literal('overview'),
    title: text,
    detail: z.string().optional(),
  }),
  z.object({
    ...shotBase,
    kind: z.literal('project-rank'),
    projectId: text,
    title: text,
    detail: z.string().optional(),
    badge: z.string().optional(),
  }),
  z.object({
    ...shotBase,
    kind: z.literal('project-feature'),
    projectId: text,
    title: text,
    detail: z.string().optional(),
    metricValue: z.string().optional(),
    metricLabel: z.string().optional(),
    bullets: z.array(text).default([]),
    tags: z.array(text).default([]),
    media: mediaAssetSchema.optional(),
  }),
  z.object({
    ...shotBase,
    kind: z.literal('project-install'),
    projectId: text,
    title: text,
    detail: z.string().optional(),
    command: text,
    terminal: z.boolean().default(true),
    response: z.string().optional(),
    tags: z.array(text).default([]),
  }),
  z.object({
    ...shotBase,
    kind: z.literal('recap'),
    title: text,
    detail: z.string().optional(),
  }),
  z.object({
    ...shotBase,
    kind: z.literal('signoff'),
    title: text,
    subtitle: z.string().optional(),
  }),
]);

export type WeeklyShot = z.infer<typeof shotSchema>;

export const githubWeeklyRoundupSchema = z.object({
  issue: text,
  snapshotDate: z.string().optional(),
  bgm: z
    .object({
      src: text,
      volume: z.number().min(0).max(1).default(0.13),
    })
    .optional(),
  media: z
    .object({
      trendingScreenshot: text.optional(),
      trendingSize: imageSizeSchema.optional(),
    })
    .optional(),
  projects: z.array(projectSchema).min(1),
  shots: z.array(shotSchema).min(1),
});

export type GithubWeeklyRoundupProps = z.infer<typeof githubWeeklyRoundupSchema>;

export const githubWeeklyRoundupDefaults: GithubWeeklyRoundupProps =
  githubWeeklyRoundupSchema.parse(rawContent);
