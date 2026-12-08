import { z } from 'zod';

export const stepFlowSchema = z.object({
  headline: z.string(),
  steps: z
    .array(
      z.object({
        title: z.string().min(2).max(4),
      }),
    )
    .min(3)
    .max(6),
});

export type StepFlowProps = z.infer<typeof stepFlowSchema>;

export const stepFlowDefaults: StepFlowProps = {
  headline: '四步跑通\n交付闭环',
  steps: [
    { title: '拆解需求' },
    { title: '方案设计' },
    { title: '自动构建' },
    { title: '上线验证' },
  ],
};
