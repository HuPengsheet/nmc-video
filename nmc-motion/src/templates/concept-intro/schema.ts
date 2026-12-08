import { z } from 'zod';

export const conceptIntroSchema = z.object({
  concept: z.string().min(1),
  facets: z.array(z.object({ title: z.string().min(2).max(4) })).min(2).max(4),
});

export type ConceptIntroProps = z.infer<typeof conceptIntroSchema>;

export const conceptIntroDefaults: ConceptIntroProps = {
  concept: '空间计算',
  facets: ['真实空间', '实时感知', '自然交互'].map((title) => ({ title })),
};
