import { z } from 'zod';

export const feedbackLoopSchema = z.object({
  centerTitle: z.string().min(2).max(4),
  nodes: z.array(z.object({ title: z.string().min(2).max(5) })).min(3).max(5),
});

export type FeedbackLoopProps = z.infer<typeof feedbackLoopSchema>;

export const feedbackLoopDefaults: FeedbackLoopProps = {
  centerTitle: '持续进化',
  nodes: [{ title: '输入感知' }, { title: '模型推理' }, { title: '动作输出' }, { title: '信号回流' }],
};
