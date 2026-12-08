import { z } from 'zod';

export const coreThesisSchema = z.object({
  pillars: z.array(z.object({ title: z.string().min(2).max(5) })).min(2).max(4),
  thesis: z.string().min(1),
});

export type CoreThesisProps = z.infer<typeof coreThesisSchema>;

export const coreThesisDefaults: CoreThesisProps = {
  pillars: ['结构先行', '数据驱动', '持续复利'].map((title) => ({ title })),
  thesis: '系统决定上限\n而非单点爆发',
};
