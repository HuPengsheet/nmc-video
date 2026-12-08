import {z} from 'zod';

const item = z.object({
  label: z.string(),
  visualType: z.enum(['flow', 'principle', 'compare', 'metaphor']),
  tag: z.string(),
});
export const chaosToClaritySchema = z.object({
  chaosBadge: z.string().default('只听声音 · 容易绕晕'),
  clarityBadge: z.string().default('AI 讲解动画 · 一眼看懂'),
  centerBadge: z.string().default('AI'),
  items: z
    .array(item)
    .min(2)
    .max(4)
    .default([
      {label: '复杂流程', visualType: 'flow', tag: '动态流程图'},
      {label: '底层原理', visualType: 'principle', tag: '结构拆解'},
      {label: '方案对比', visualType: 'compare', tag: '分屏对照'},
    ]),
  holdFrames: z.number().int().min(0).max(120).default(24),
});
export type ChaosToClarityProps = z.infer<typeof chaosToClaritySchema>;
export const chaosToClarityDefaults = chaosToClaritySchema.parse({});
