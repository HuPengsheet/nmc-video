import { z } from 'zod';

export const productShowcaseSchema = z.object({
  productName: z.string().min(1),
  features: z
    .array(
      z.object({
        title: z.string().min(1).max(5),
        zone: z.enum(['topLeft', 'topRight', 'bottomLeft', 'bottomRight']),
      }),
    )
    .min(3)
    .max(4)
    .refine(
      (features) => new Set(features.map(({ zone }) => zone)).size === features.length,
      'Each feature needs a distinct zone',
    ),
});

export type ProductShowcaseProps = z.infer<typeof productShowcaseSchema>;

export const productShowcaseDefaults: ProductShowcaseProps = {
  productName: '工作台 Pro',
  features: [
    { title: '极速检索', zone: 'topLeft' },
    { title: '多维画布', zone: 'topRight' },
    { title: '实时预览', zone: 'bottomLeft' },
    { title: '一键交付', zone: 'bottomRight' },
  ],
};
