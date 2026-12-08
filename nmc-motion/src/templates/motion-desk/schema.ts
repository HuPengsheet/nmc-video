import { z } from 'zod';

export const motionDeskSchema = z.object({
  sentenceLead: z.string().default('现在 AI 根据文稿'),
  keyword: z.string().default('自动配好'),
  metricPercent: z.number().int().min(0).max(100).default(63),
  chapterLabel: z.string().default('PART 02 · 数字与清单'),
  durationInFrames: z.number().int().min(180).max(1800).default(740),
});
export type MotionDeskProps = z.infer<typeof motionDeskSchema>;
export const motionDeskDefaults = motionDeskSchema.parse({});
