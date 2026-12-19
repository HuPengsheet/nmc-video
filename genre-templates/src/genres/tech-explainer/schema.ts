import { continuitySchema } from './continuous/model';
import { z } from 'zod';
import { diagramBeat, diagramHeading } from './diagram-schema';
import content from './content.json';
const text = (max: number) =>
  z
    .string()
    .trim()
    .min(1)
    .max(max)
    .regex(/^[^\n\r]+$/);
const count = z.number().int().min(1).max(16);
const side = z.object({ layers: count, value: text(9), label: text(9) });
export const hookSchema = z.object({
  topic: text(9),
  dark: z.boolean().optional(),
  compression: z.boolean().optional(),
  question: text(11),
  minimal: z.boolean().optional(),
  context: text(22).optional(),
  left: side,
  right: side,
  badge: text(8).optional(),
  coverNote: text(26).optional(),
});
const base = {
  frames: z.number().int().positive(),
  cues: z.array(z.object({ at: z.number().int().nonnegative(), text: text(21) })),
};
const header = { ...base, overline: text(24), title: text(14) };
const score = z.number().min(0).max(999);
const option = z.object({ label: text(4), before: score, after: score });
const shot = z.discriminatedUnion('kind', [
  z.object({
    ...base,
    ...diagramHeading,
    kind: z.literal('diagram'),
    dark: z.boolean(),
    beats: z.array(diagramBeat).min(1),
  }),
  z.object({ ...base, kind: z.literal('hook') }),
  z.object({
    ...header,
    kind: z.literal('grid'),
    before: count,
    after: count,
    unit: text(4),
    note: text(23),
  }),
  z.object({
    ...header,
    kind: z.literal('ruler'),
    origin: z.number().min(-99).max(99),
    step: z.number().min(0.001).max(100),
    intervals: z.number().int().min(2).max(8),
    values: z.tuple([z.number(), z.number()]),
    note: text(20),
  }),
  z.object({
    ...header,
    kind: z.literal('bars'),
    prompt: text(9),
    options: z.array(option).length(3),
    stages: z.tuple([text(8), text(8)]),
  }),
  z.object({
    ...header,
    kind: z.literal('merge'),
    inputs: z.tuple([text(6), text(6)]),
    output: text(6),
  }),
]);
export const techExplainerSchema = z
  .object({
    voice: z.string().regex(/^(?:|audio\/[\w/\u3400-\u9fff-]+\.(?:wav|mp3|m4a))$/),
    hook: hookSchema,
    continuity: continuitySchema.optional(),
    shots: z.array(shot).min(3),
  })
  .superRefine(({ shots, continuity }, ctx) => {
    if (continuity && continuity.worlds.at(-1)?.end !== shots.reduce((n, s) => n + s.frames, 0))
      ctx.addIssue({ code: 'custom', message: '连续舞台长度与时间轴不符' });
    const fail = (i: number, message: string) =>
      ctx.addIssue({ code: 'custom', path: ['shots', i], message });
    if (
      shots[0]?.kind !== 'hook' ||
      !(shots.at(-1)?.kind === 'merge' || shots.at(-1)?.kind === 'diagram')
    )
      fail(0, '第一镜必须是 hook，结尾必须是 merge 或 diagram');
    shots.forEach((s, i) => {
      if (
        s.kind === 'diagram' &&
        s.beats.some(
          (b, j) => b.cue >= s.cues.length || (j === 0 ? b.cue !== 0 : b.cue <= s.beats[j - 1].cue),
        )
      )
        fail(i, '图解从第 0 条字幕开始，触发索引必须递增且在镜内');
      if (i > 0 && s.kind === 'hook') fail(i, '开场只出现一次');
      if (s.cues.some((c, j) => c.at >= s.frames || (j > 0 && c.at <= s.cues[j - 1].at)))
        fail(i, '字幕起点按镜内帧递增，且不能越界');
      if (
        s.kind === 'ruler' &&
        s.values.some((v) => v < s.origin - 1e-9 || v > s.origin + s.step * s.intervals + 1e-9)
      )
        fail(i, '取样值必须在尺子范围内');
      if (
        s.kind === 'bars' &&
        (['before', 'after'] as const).some(
          (k) =>
            s.options.filter((o) => o[k] === Math.max(...s.options.map((m) => m[k]))).length !== 1,
        )
      )
        fail(i, '两个阶段都需要唯一最高分');
    });
  });
export type Props = z.infer<typeof techExplainerSchema>;
export type Shot = Props['shots'][number];
export const defaults = techExplainerSchema.parse(content);
