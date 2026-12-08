import { z } from 'zod';

const label = z.string().min(2).max(5);
export const partToWholeSchema = z.object({
  whole: z.string(),
  parts: z
    .array(z.object({ title: label, weight: z.number().finite().positive() }))
    .min(3)
    .max(5),
});
export type PartToWholeProps = z.infer<typeof partToWholeSchema>;
export const partToWholeDefaults: PartToWholeProps = {
  whole: '完整生态',
  parts: [
    {
      title: '硬件载体',
      weight: 32,
    },
    {
      title: '操作系统',
      weight: 28,
    },
    {
      title: '核心模型',
      weight: 24,
    },
    {
      title: '应用生态',
      weight: 16,
    },
  ],
};
