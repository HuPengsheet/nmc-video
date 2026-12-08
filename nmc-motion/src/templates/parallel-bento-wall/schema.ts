import {z} from 'zod';

export const parallelBentoWallSchema = z.object({
  headline: z.string(),
  items: z.array(z.object({title: z.string()})).min(2).max(6),
});
export type ParallelBentoWallProps = z.infer<typeof parallelBentoWallSchema>;
export const parallelBentoWallDefaults: ParallelBentoWallProps = {
  headline: '四个维度\n决定感官',
  items: ['速度', '精度', '稳定', '成本'].map(title => ({title})),
};
