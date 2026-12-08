import {z} from 'zod';

export const mappedCutDemoSchema = z.object({
  headerKicker: z.string().default('AI 智能粗剪'),
  headerTitle: z.string().default('文稿同步 · 一键删废话'),
  pairs: z
    .array(
      z.object({
        id: z.string(),
        text: z.string(),
        clipLabel: z.string(),
        kind: z.enum(['keep', 'filler', 'pause']),
        durationLabel: z.string(),
      }),
    )
    .min(2)
    .max(6)
    .default([
      {
        id: 'p1',
        text: '拍口播最耗时的',
        clipLabel: 'CLIP 01',
        kind: 'keep',
        durationLabel: '1.8s',
      },
      {
        id: 'p2',
        text: '嗯…那个',
        clipLabel: '语气词',
        kind: 'filler',
        durationLabel: '0.9s',
      },
      {
        id: 'p3',
        text: '往往是后期粗剪',
        clipLabel: 'CLIP 02',
        kind: 'keep',
        durationLabel: '2.1s',
      },
      {
        id: 'p4',
        text: '空白停顿',
        clipLabel: '静音',
        kind: 'pause',
        durationLabel: '2.4s',
      },
      {
        id: 'p5',
        text: '现在交给 AI',
        clipLabel: 'CLIP 03',
        kind: 'keep',
        durationLabel: '1.6s',
      },
    ]),
  takes: z
    .array(z.object({label: z.string(), note: z.string(), kept: z.boolean()}))
    .min(2)
    .max(4)
    .default([
      {label: 'Take 01', note: '说卡壳了', kept: false},
      {label: 'Take 02', note: '中间忘词', kept: false},
      {label: 'Take 03', note: '最顺畅的一遍', kept: true},
    ]),
  outroBadge: z.string().default('粗剪完成 · 节奏紧凑'),
  holdFrames: z.number().int().min(0).max(120).default(36),
});

export type MappedCutDemoProps = z.infer<typeof mappedCutDemoSchema>;
export const mappedCutDemoDefaults = mappedCutDemoSchema.parse({});
