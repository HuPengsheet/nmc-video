import { z } from 'zod';

export const valueComparisonSchema = z.object({
  headline: z.string(),
  unit: z.string(),
  items: z.array(z.object({ label: z.string(), value: z.number().nonnegative(), highlight: z.boolean().optional() }))
    .min(3).max(6),
});

export type ValueComparisonProps = z.infer<typeof valueComparisonSchema>;

export const valueComparisonDefaults: ValueComparisonProps = {
  headline: '性能对比\n数量级跃迁',
  unit: 'x',
  items: [
    { label: '基准版', value: 12 },
    { label: '优化版', value: 28 },
    { label: '集群版', value: 64 },
    { label: '新架构', value: 148, highlight: true },
  ],
};
