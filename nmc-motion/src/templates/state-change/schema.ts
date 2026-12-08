import { z } from 'zod';

export const stateChangeSchema = z.object({
  headline: z.string(),
  states: z.array(z.object({ title: z.string().min(2).max(5) })).min(3).max(4),
});

export type StateChangeProps = z.infer<typeof stateChangeSchema>;

export const stateChangeDefaults: StateChangeProps = {
  headline: '状态跃迁\n质变瞬间',
  states: [{ title: '静默待命' }, { title: '临界激活' }, { title: '稳态运行' }],
};
