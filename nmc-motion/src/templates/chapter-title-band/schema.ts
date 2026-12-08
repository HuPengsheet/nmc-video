import { z } from 'zod';

export const chapterTitleBandSchema = z.object({
  mode: z.enum(['corner_pill', 'lower_third', 'cta_card']).default('corner_pill'),
  chapterIndex: z.number().int().min(1).max(9).default(2),
  totalChapters: z.number().int().min(1).max(6).default(4),
  kicker: z.string().default('CHAPTER 02'),
  showCornerKicker: z.boolean().optional(),
  title: z.string().default('自动剪掉停顿和重复'),
  subtitle: z.string().default('语音转文字 · 一键智能粗剪'),
  ctaPrompt: z.string().default('评论区聊聊'),
  holdFrames: z.number().int().min(0).max(180).default(56),
  exitAnimation: z.boolean().default(true),
  previewBackdrop: z.boolean().default(false),
  showSafeGuides: z.boolean().default(false),
});

export type ChapterTitleBandProps = z.infer<typeof chapterTitleBandSchema>;
export const chapterTitleBandDefaults = chapterTitleBandSchema.parse({});
