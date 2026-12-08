import { z } from 'zod';

export const overlayKeywordCardSchema = z.object({
  variant: z.enum(['keyword', 'metric', 'checklist']).default('keyword'),
  side: z.enum(['left', 'right']).default('right'),
  kicker: z.string().default('核心重点'),
  title: z.string().default('一键删掉废话'),
  subtitle: z.string().default('空白停顿 · 语气词自动标红'),
  metricValue: z.number().default(80),
  metricSuffix: z.string().default('%'),
  metricDelta: z.string().default('提效 6×'),
  metricProgress: z.number().min(0).max(1).default(0.8),
  items: z.array(z.string()).min(1).max(5).default(['自动删停顿', '智能加动效', '生成讲解图', '打造吸睛开头']),
  holdFrames: z.number().int().min(0).max(180).default(56),
  exitAnimation: z.boolean().default(true),
  previewBackdrop: z.boolean().default(false),
  showSafeGuides: z.boolean().default(false),
});

export type OverlayKeywordCardProps = z.infer<typeof overlayKeywordCardSchema>;
export const overlayKeywordCardDefaults = overlayKeywordCardSchema.parse({});
