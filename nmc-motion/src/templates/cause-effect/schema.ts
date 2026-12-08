import { z } from 'zod';

const label = z.string().min(2).max(5);
export const causeEffectSchema = z.object({
  causes: z
    .array(z.object({ title: label }))
    .min(2)
    .max(4),
  catalyst: label,
  effect: z.string(),
});
export type CauseEffectProps = z.infer<typeof causeEffectSchema>;
export const causeEffectDefaults: CauseEffectProps = {
  causes: [
    {
      title: '算力跃升',
    },
    {
      title: '数据积累',
    },
    {
      title: '算法收敛',
    },
  ],
  catalyst: '临界突破',
  effect: '生产力重构',
};
