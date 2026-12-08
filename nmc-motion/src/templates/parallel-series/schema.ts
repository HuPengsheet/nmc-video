import { z } from 'zod';

/**
 * 「并列关系」模板的入参。
 * 故意只有两个字段：一句总述 + 若干并列条目。
 * 编号（01/02/03…）由位置自动生成，不需要手写。
 */
export const parallelSeriesSchema = z.object({
  headline: z.string(),
  items: z
    .array(
      z.object({
        title: z.string(),
      }),
    )
    .min(2)
    .max(8),
});

export type ParallelSeriesProps = z.infer<typeof parallelSeriesSchema>;

export const parallelSeriesDefaults: ParallelSeriesProps = {
  headline: '四个维度\n决定感官',
  items: [
    { title: '速度' },
    { title: '精度' },
    { title: '稳定' },
    { title: '成本' },
  ],
};
