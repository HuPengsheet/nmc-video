import type { TemplateManifest } from '../../lib/manifest';

export const manifest = {
  id: 'OverlayKeywordCard',
  zhName: '口播叠加字卡',
  desc: '透明底人像安全区叠加套件：高亮关键词卡、跳动大数指标、侧边要点清单，避开人脸与字幕',
  relation: 'R2_define',
  secondaryRelations: ['R3_parallel', 'R5_compare'],
  carrier: 'C2_overlay',
  requires: ['text'],
  tempo: 'beat',
  arity: { min: 1, max: 5 },
  layer: { alpha: true, safeZones: ['left_rail', 'right_rail'] },
  seam: { supportsZeroHold: true },
  legacyFolder: '05-叠加与装置',
} satisfies TemplateManifest;
