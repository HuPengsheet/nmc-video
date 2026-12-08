import { z } from 'zod';

export const trendChangeSchema = z.object({
  headline: z.string(),
  points: z.array(z.object({ label: z.string(), value: z.number() }))
    .min(4).max(7),
});

export type TrendChangeProps = z.infer<typeof trendChangeSchema>;

export const trendChangeDefaults: TrendChangeProps = {
  headline: '拐点之后\n指数增长',
  points: [
    { label: 'Q1', value: 18 },
    { label: 'Q2', value: 24 },
    { label: 'Q3', value: 39 },
    { label: 'Q4', value: 78 },
    { label: 'Q5', value: 136 },
  ],
};
