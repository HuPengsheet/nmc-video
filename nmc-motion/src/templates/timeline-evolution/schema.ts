import { z } from 'zod';

export const timelineEvolutionSchema = z.object({
  headline: z.string(),
  eras: z
    .array(
      z.object({
        year: z.string(),
        title: z.string().min(2).max(5),
        scale: z.number().min(1).max(100),
      }),
    )
    .min(3)
    .max(5),
});

export type TimelineEvolutionProps = z.infer<typeof timelineEvolutionSchema>;

export const timelineEvolutionDefaults: TimelineEvolutionProps = {
  headline: '十年演进\n三次跃迁',
  eras: [
    { year: '2018', title: '单点工具', scale: 22 },
    { year: '2021', title: '云端协同', scale: 45 },
    { year: '2024', title: '智能生成', scale: 74 },
    { year: '2026', title: '自主代理', scale: 100 },
  ],
};
