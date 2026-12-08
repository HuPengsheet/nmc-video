import { z } from 'zod';

export const concurrentExecutionSchema = z.object({
  headline: z.string(),
  lanes: z
    .array(
      z
        .object({
          title: z.string().min(2).max(5),
          startRatio: z.number().min(0).max(1),
          endRatio: z.number().min(0).max(1),
        })
        .refine(
          (lane) => lane.endRatio >= lane.startRatio,
          'End must follow start',
        ),
    )
    .min(3)
    .max(5),
  joinLabel: z.string().min(2).max(5),
});

export type ConcurrentExecutionProps = z.infer<
  typeof concurrentExecutionSchema
>;

export const concurrentExecutionDefaults: ConcurrentExecutionProps = {
  headline: '多路并发\n同步收敛',
  lanes: [
    { title: '词法分析', startRatio: 0, endRatio: 0.62 },
    { title: '类型推导', startRatio: 0.12, endRatio: 0.85 },
    { title: '资源打包', startRatio: 0.08, endRatio: 0.94 },
    { title: '静态校验', startRatio: 0.25, endRatio: 1 },
  ],
  joinLabel: '汇聚完成',
};
