import { z } from 'zod';

const label = z.string().min(2).max(5);
export const comparisonSchema = z.object({
  headline: z.string(),
  leftTitle: z.string(),
  rightTitle: z.string(),
  pairs: z
    .array(z.object({ left: label, right: label }))
    .min(2)
    .max(4),
});
export type ComparisonProps = z.infer<typeof comparisonSchema>;
export const comparisonDefaults: ComparisonProps = {
  headline: '两种路径\n截然不同',
  leftTitle: '传统模式',
  rightTitle: '智能架构',
  pairs: [
    {
      left: '人工串联',
      right: '自动协同',
    },
    {
      left: '线性耗时',
      right: '并发加速',
    },
    {
      left: '经验驱动',
      right: '实时反馈',
    },
  ],
};
