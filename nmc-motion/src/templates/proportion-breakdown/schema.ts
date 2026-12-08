import { z } from 'zod';

export const proportionBreakdownSchema = z.object({
  headline: z.string(),
  segments: z.array(z.object({ label: z.string(), percent: z.number().positive().max(100) }))
    .min(2).max(5).refine((parts) => Math.abs(parts.reduce((sum, p) => sum + p.percent, 0) - 100) <= 1),
});

export type ProportionBreakdownProps = z.infer<typeof proportionBreakdownSchema>;

export const proportionBreakdownDefaults: ProportionBreakdownProps = {
  headline: '核心构成\n一眼看清',
  segments: [
    { label: '研发投入', percent: 48 },
    { label: '基础设施', percent: 26 },
    { label: '生态建设', percent: 16 },
    { label: '日常运营', percent: 10 },
  ],
};
