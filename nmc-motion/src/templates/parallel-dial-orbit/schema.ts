import { z } from 'zod';

export const parallelDialOrbitSchema = z.object({
  headline: z.string(),
  items: z.array(z.object({ title: z.string() })).min(2).max(6),
});

export type ParallelDialOrbitProps = z.infer<typeof parallelDialOrbitSchema>;
export const parallelDialOrbitDefaults: ParallelDialOrbitProps = {
  headline: '四个维度\n决定感官',
  items: ['速度', '精度', '稳定', '成本'].map((title) => ({ title })),
};
