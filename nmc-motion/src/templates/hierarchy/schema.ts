import { z } from 'zod';

const label = z.string().min(2).max(5);
export const hierarchySchema = z.object({
  root: z.string(),
  branches: z
    .array(z.object({ title: label, children: z.array(label).length(2) }))
    .min(2)
    .max(3),
});
export type HierarchyProps = z.infer<typeof hierarchySchema>;
export const hierarchyDefaults: HierarchyProps = {
  root: '总控中枢',
  branches: [
    {
      title: '感知层',
      children: ['视觉', '语音'],
    },
    {
      title: '决策层',
      children: ['规划', '调度'],
    },
    {
      title: '执行层',
      children: ['接口', '反馈'],
    },
  ],
};
