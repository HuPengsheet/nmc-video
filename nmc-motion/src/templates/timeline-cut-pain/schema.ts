import {z} from 'zod';

export const timelineCutPainSchema = z.object({
  kicker: z.string().default('传统手动粗剪'),
  title: z.string().default('从头听到尾 · 一点一点手动切'),
  issues: z
    .array(
      z.object({
        label: z.string(),
        detail: z.string(),
        kind: z.enum(['pause', 'retake', 'filler']),
        cutsAdded: z.number().int().nonnegative(),
      }),
    )
    .min(2)
    .max(6)
    .default([
      {label: '卡壳停顿', detail: '空白 2.4s', kind: 'pause', cutsAdded: 6},
      {label: '说错重录', detail: '重说 3 遍', kind: 'retake', cutsAdded: 9},
      {label: '语气词', detail: '嗯、啊、那个', kind: 'filler', cutsAdded: 12},
    ]),
  totalCostLabel: z.string().default('手动切 27 刀 · 耗时 45 min'),
  holdFrames: z.number().int().min(0).max(120).default(24),
});
export type TimelineCutPainProps = z.infer<typeof timelineCutPainSchema>;
export const timelineCutPainDefaults = timelineCutPainSchema.parse({});
