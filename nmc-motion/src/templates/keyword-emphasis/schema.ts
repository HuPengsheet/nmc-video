import { z } from 'zod';

export const keywordEmphasisSchema = z.object({
  prefix: z.string(),
  keyword: z.string().min(2).max(5),
  suffix: z.string().optional(),
});

export type KeywordEmphasisProps = z.infer<typeof keywordEmphasisSchema>;

export const keywordEmphasisDefaults: KeywordEmphasisProps = {
  prefix: '真正拉开差距的\n从来不是努力而是',
  keyword: '杠杆',
  suffix: '本身',
};
