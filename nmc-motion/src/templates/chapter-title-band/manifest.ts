import type { TemplateManifest } from '../../lib/manifest';

export const manifest = {
  id: 'ChapterTitleBand',
  zhName: '章节与互动装置条',
  desc: '透明底口播结构装置：左上章节角标、左下三分之一标题条、右侧评论互动 CTA 卡片',
  relation: 'R0_device',
  carrier: 'C5_device',
  requires: ['text'],
  tempo: 'beat',
  arity: { min: 1, max: 6 },
  layer: { alpha: true, safeZones: ['top_corner', 'lower_third', 'right_rail'] },
  seam: { supportsZeroHold: true },
  legacyFolder: '05-叠加与装置',
} satisfies TemplateManifest;
