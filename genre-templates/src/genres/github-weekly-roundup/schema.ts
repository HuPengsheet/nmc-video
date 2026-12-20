import {
  checkLayout,
  editorialLayouts,
  isEditorial,
  resolveFeatureLayout,
  stackHeight,
} from './featureLayout';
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

const rect = imageSizeSchema.extend({ x: nonNegative, y: nonNegative });
const timedText = z.object({ revealAtFrame: nonNegative, text });
const mediaFields = {
  src: text,
  sourceLabel: text.optional(),
  badge: text.optional(),
  sourceSize: imageSizeSchema.optional(),
  fit: z.enum(['contain', 'cover']).optional(),
  dark: z.boolean().optional(),
  crop: rect.optional(),
  marks: z.array(rect.extend({ revealAtFrame: nonNegative, until: positive.optional() })).optional(),
};
const still = z.object({
  ...mediaFields,
  kind: z.literal('image'),
  alt: text.optional(),
  integerStack: z.boolean().optional(),
  viewport: rect.optional(),
  stackedCrops: z.array(rect).min(2).optional(),
  stackGap: nonNegative.optional(),
});
const clip = z.object({
  from: nonNegative,
  to: positive,
  sourceStart: nonNegative,
  playbackRate: z.number().positive().optional(),
  freeze: z.boolean().optional(),
});
const mediaAssetSchema = z.discriminatedUnion('kind', [
  still,
  z.object({
    ...mediaFields,
    kind: z.literal('video'),
    durationInFrames: positive,
    sourceFps: z.number().positive().default(30),
    startFrom: nonNegative.optional(),
    playbackRate: z.number().positive().optional(),
    loop: z.boolean().optional(),
    clips: z.array(clip).min(1).optional(),
  }),
]);
const mediaFieldsForShot = {
  media: mediaAssetSchema.optional(),
  mediaStages: z
    .array(z.object({ revealAtFrame: nonNegative, media: mediaAssetSchema }))
    .min(1)
    .optional(),
};
const node = z.object({ id: text, label: text, icon: text.optional(), note: text.optional() });
const nodes = z.array(node).min(1).max(3);
const cueState = z.object({
  subtitleIndex: nonNegative,
  projectIds: z.array(text).min(1).optional(),
  extraSteps: z.array(nonNegative).optional(),
  stepIndex: nonNegative.optional(),
  stageIndex: nonNegative.optional(),
});
const commandBlock = z.object({
  code: text,
  prompt: z.string().optional(),
  badge: text.optional(),
  revealAtFrame: nonNegative.optional(),
});
export type Crop = z.infer<typeof rect>;
export type ShotCue = z.infer<typeof cueState>;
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
  seamlessFromPrev: z.boolean().optional(),
  cueStates: z.array(cueState).optional(),
  gapBehavior: z.enum(['hold', 'reset']).optional(),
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
    info: z.array(timedText).optional(),
    scrollY: nonNegative.optional(),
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
    push: z
      .object({ from: nonNegative, to: positive, gainAt: nonNegative, viewport: rect, highlight: rect })
      .optional(),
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
    ...mediaFieldsForShot,
    contentHeight: positive.max(710).optional(),
    mediaSide: z.enum(['left', 'right']).optional(),
    hideIndex: z.boolean().optional(),
    relation: text.optional(),
    pulse: z.object({ from: nonNegative, to: positive }).optional(),
    stickers: z
      .array(
        rect.extend({
          statusCues: z.array(timedText).min(1),
          icon: text.optional(),
          value: text.optional(),
          variant: z.enum(['paper', 'ink', 'accent']).optional(),
          fontSize: positive.optional(),
          until: positive.optional(),
          connectTo: z.array(nonNegative).optional(),
          inside: z.boolean().optional(),
        }),
      )
      .optional(),
    cards: z
      .array(
        z.object({
          label: text,
          value: text,
          unit: text.optional(),
          icon: text.optional(),
          pending: text.optional(),
          revealAtFrame: nonNegative,
          variant: z.enum(['paper', 'ink']).optional(),
        }),
      )
      .min(1)
      .max(2)
      .optional(),
    statusCues: z.array(timedText).min(1).optional(),
    comparison: z.boolean().optional(),
    summaryCue: timedText.optional(),
    lines: z.array(z.array(text).min(1)).max(2).optional(),
    lineCues: z.array(z.object({ revealAtFrame: nonNegative, term: nonNegative })).optional(),
    layout: z
      .enum([
        ...editorialLayouts,
        'media-left',
        'media-right',
        'compare-diagram',
        'hub-flow',
        'steps-strip',
        'dual-media',
      ])
      .optional(),
    window: imageSizeSchema.optional(),
    gap: nonNegative.optional(),
    headingGap: nonNegative.optional(),
    callout: text.optional(),
    paired: z.boolean().optional(),
    metrics: z.array(timedText).optional(),
    caption: text.optional(),
    diagram: z.object({ sources: nodes, target: node }).optional(),
    flow: z
      .object({
        leftNodes: nodes,
        rightNodes: nodes,
        edges: z.array(z.object({ from: text, to: text })).min(1),
      })
      .optional(),
    steps: z
      .array(z.object({ title: text, detail: text.optional(), media: still }))
      .length(3)
      .optional(),
    secondaryMedia: mediaAssetSchema.optional(),
  }),
  z.object({
    ...shotBase,
    kind: z.literal('project-install'),
    ...mediaFieldsForShot,
    reserveFooter: z.boolean().optional(),
    noteAt: nonNegative.optional(),
    headerIcon: text.optional(),
    headerLabel: text.optional(),
    note: text.optional(),
    blocks: z.array(commandBlock).min(1).max(2).optional(),
    promptCues: z.array(timedText).optional(),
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
    idleLabel: text.optional(),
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

export type ShotOf<K extends WeeklyShot['kind']> = Extract<WeeklyShot, { kind: K }>;

export const githubWeeklyRoundupSchema = z
  .object({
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
  })
  .superRefine(({ projects, shots }, ctx) => {
    const ids = new Map(projects.map((p, i) => [p.id, i]));
    if (ids.size !== projects.length) ctx.addIssue({ code: 'custom', message: 'Duplicate project ID' });
    const seen = new Set<string>();
    shots.forEach((s, index) => {
      const fail = (reason: string) =>
        ctx.addIssue({ code: 'custom', message: s.id + ' · ' + reason, path: ['shots', index] });
      if (seen.has(s.id)) fail('Duplicate shot ID');
      seen.add(s.id);
      if ('projectId' in s && !ids.has(s.projectId)) fail('Unknown project');
      if (s.seamlessFromPrev && !index) fail('Missing previous shot');
      if (
        s.subtitles.some(
          (c, i) =>
            c.startFrame >= c.endFrame ||
            c.endFrame > s.frames ||
            c.startFrame < (s.subtitles[i - 1]?.endFrame ?? 0),
        )
      )
        fail('Invalid subtitle interval');
      const ordered = (items?: { revealAtFrame: number }[]) => {
        if (
          items?.some(
            (item, i) =>
              item.revealAtFrame >= s.frames || item.revealAtFrame <= (items[i - 1]?.revealAtFrame ?? -1),
          )
        )
          fail('Invalid reveal frames');
      };
      const within = (r: Crop, size: { width: number; height: number }) =>
        r.x + r.width <= size.width && r.y + r.height <= size.height;
      const modern = s.kind === 'project-feature' && isEditorial(s);
      const targetCount = modern ? resolveFeatureLayout(s).targets : undefined;
      if (modern) {
        const prev = shots[index - 1];
        checkLayout(s, prev?.kind === 'project-feature' ? prev : undefined, fail);
        ordered(s.statusCues);
        ordered(s.lineCues);
        const terms = s.lines?.flat().length ?? 0;
        if (
          s.lineCues?.some((c) => c.term >= terms) ||
          s.cards?.some((c) => c.revealAtFrame >= s.frames) ||
          (s.summaryCue && s.summaryCue.revealAtFrame >= s.frames)
        )
          fail('Invalid metric timing or term');
        s.stickers?.forEach((st, i) => {
          ordered(st.statusCues);
          if (
            (st.until !== undefined &&
              (st.until > s.frames || st.until <= st.statusCues.at(-1)!.revealAtFrame)) ||
            st.connectTo?.some((t) => t === i || t >= (s.stickers?.length ?? 0))
          )
            fail('Invalid sticker timing or connection');
        });
      }
      const asset = (m: MediaAsset, size: { width: number; height: number }, span = s.frames) => {
        const stack = m.kind === 'image' ? m.stackedCrops : undefined;
        if (m.kind === 'image') {
          if (m.viewport && (!within(m.viewport, size) || stack)) fail('Invalid media viewport');
          if (
            m.integerStack &&
            (!stack ||
              stack.reduce((n, c) => n + stackHeight(size.width, c), 0) +
                (stack.length - 1) * (m.stackGap ?? 0) !==
                size.height)
          )
            fail('Stack does not fill viewport');
        }
        if (stack && m.crop) fail('Choose crop or stackedCrops');
        for (const r of [...(stack ?? []), ...(m.crop ? [m.crop] : [])]) {
          if (!m.sourceSize || !within(r, m.sourceSize)) fail('Crop outside source');
        }
        if (stack && (stack.length - 1) * (m.kind === 'image' ? (m.stackGap ?? 0) : 0) >= size.height)
          fail('Stack gap too large');
        for (const mark of m.marks ?? []) {
          if (
            !within(mark, size) ||
            mark.revealAtFrame >= (mark.until ?? s.frames) ||
            (mark.until ?? s.frames) > s.frames
          )
            fail('Mark outside viewport or shot');
        }
        if (m.kind !== 'video') return;
        if ((m.startFrom ?? 0) >= m.durationInFrames) fail('Source offset outside video');
        if (
          !m.clips &&
          modern &&
          !m.loop &&
          (m.startFrom ?? 0) + ((span - 1) * (m.playbackRate ?? 1) * m.sourceFps) / 30 >= m.durationInFrames
        )
          fail('Video exceeds source');
        if (!m.clips) return;
        if (m.loop || m.startFrom !== undefined || m.playbackRate !== undefined)
          fail('Clips replace single-clip timing');
        let cursor = 0;
        for (const c of m.clips) {
          const last =
            c.sourceStart + (c.freeze ? 0 : ((c.to - c.from - 1) * (c.playbackRate ?? 1) * m.sourceFps) / 30);
          if (c.from !== cursor || c.to <= c.from || c.to > span || last >= m.durationInFrames)
            fail('Clip gap, overlap or invalid last sample');
          cursor = c.to;
        }
        if (cursor !== span) fail('Clips must span the whole media interval');
      };
      if (s.kind === 'hook') ordered(s.info);
      if (s.kind === 'project-rank' && s.push) {
        const p = s.push,
          source = projects[ids.get(s.projectId) ?? 0]?.media?.repoSize;
        if (
          !source ||
          p.viewport.width !== 1080 ||
          p.viewport.height !== 528 ||
          !within(p.viewport, source) ||
          !within(p.highlight, p.viewport) ||
          p.from >= p.to ||
          p.to >= s.frames ||
          p.gainAt >= s.frames
        )
          fail('Invalid repository push');
      }
      if (s.kind === 'project-feature' || s.kind === 'project-install') {
        const box =
          s.kind === 'project-install'
            ? { width: 732, height: 512 }
            : s.layout === 'dual-media'
              ? { width: 824, height: 500 }
              : (s.window ?? { width: 844, height: 532 });
        const inner = { width: box.width - 12, height: box.height - 12 };
        if (inner.width <= 0 || inner.height <= 0 || box.width > 1680 || (!modern && box.height > 548))
          fail('Invalid media size');
        if (s.media) asset(s.media, inner);
        if (s.mediaStages) {
          ordered(s.mediaStages);
          if (s.media || s.mediaStages[0]?.revealAtFrame !== 0) fail('Use only stages beginning at zero');
          s.mediaStages.forEach((stage, i) =>
            asset(
              stage.media,
              inner,
              (s.mediaStages?.[i + 1]?.revealAtFrame ?? s.frames) - stage.revealAtFrame,
            ),
          );
        }
        if (s.kind === 'project-install') {
          ordered(s.promptCues);
          if (s.blocks?.some((b) => (b.revealAtFrame ?? 0) >= s.frames)) fail('Block outside shot');
        } else {
          ordered(s.metrics);
          if (s.secondaryMedia) asset(s.secondaryMedia, inner);
          if (s.layout === 'dual-media' && (!s.media || !s.secondaryMedia))
            fail('Dual layout requires both media');
          if (
            (s.layout === 'media-left' || s.layout === 'media-right' || s.layout === 'hub-flow') &&
            !s.media &&
            !s.mediaStages
          )
            fail('Missing media');
          if (s.layout === 'media-left' || s.layout === 'media-right') {
            if (box.width + (s.gap ?? 28) > 1280 || box.height + (s.headingGap ?? 26) > 578)
              fail('Insufficient space for caption panel');
          }
          if (s.layout === 'compare-diagram' && !s.diagram) fail('Missing diagram');
          if (s.layout === 'steps-strip' && !s.steps) fail('Missing steps');
          s.steps?.forEach((step) => asset(step.media, { width: 480, height: 300 }));
          if (s.layout === 'hub-flow' && !s.flow) fail('Missing flow');
          if (s.flow) {
            const { leftNodes, rightNodes, edges } = s.flow;
            if (
              edges.some(
                (e) => !leftNodes.some((n) => n.id === e.from) || !rightNodes.some((n) => n.id === e.to),
              )
            )
              fail('Unknown flow endpoint');
          }
          const all = s.flow
            ? [...s.flow.leftNodes, ...s.flow.rightNodes]
            : s.diagram
              ? [...s.diagram.sources, s.diagram.target]
              : [];
          if (new Set(all.map((n) => n.id)).size !== all.length) fail('Duplicate node');
        }
      }
      const cues = new Set<number>();
      for (const c of s.cueStates ?? []) {
        if (c.subtitleIndex >= s.subtitles.length || cues.has(c.subtitleIndex))
          fail('Invalid subtitle reference');
        cues.add(c.subtitleIndex);
        if (c.projectIds) {
          const pages = new Set(c.projectIds.map((id) => Math.floor((ids.get(id) ?? -1) / 5)));
          if (pages.size !== 1 || pages.has(-1) || new Set(c.projectIds).size !== c.projectIds.length)
            fail('Invalid or cross-page highlight');
        }
        if (
          c.stepIndex !== undefined &&
          (s.kind !== 'project-feature' ||
            c.stepIndex >= (targetCount ?? s.steps?.length ?? (s.diagram || s.flow ? 4 : s.bullets.length)))
        )
          fail('Unknown step');
        if (c.extraSteps?.some((i) => s.kind !== 'project-feature' || i >= (targetCount ?? s.bullets.length)))
          fail('Unknown additional step');
        if (c.stageIndex !== undefined) {
          const count =
            s.kind === 'project-feature' && s.layout === 'dual-media'
              ? 2
              : 'mediaStages' in s
                ? (s.mediaStages?.length ?? 0)
                : 0;
          if (c.stageIndex >= count) fail('Unknown stage');
        }
      }
    });
  });

export type GithubWeeklyRoundupProps = z.infer<typeof githubWeeklyRoundupSchema>;

export const githubWeeklyRoundupDefaults: GithubWeeklyRoundupProps =
  githubWeeklyRoundupSchema.parse(rawContent);
