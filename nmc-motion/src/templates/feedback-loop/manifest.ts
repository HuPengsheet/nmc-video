import type { TemplateManifest } from '../../lib/manifest';

export const manifest = {
  id: 'FeedbackLoop',
  zhName: '反馈循环',
  desc: '脉冲绕中心节点循环传递。',
  relation: 'R9_loop',
  carrier: 'C1_fullscreen',
  requires: ['text'],
  tempo: 'segment',
  arity: { min: 3, max: 5 },
  layer: { alpha: false, safeZones: ['full'] },
  seam: { supportsZeroHold: false },
  legacyFolder: '03-过程与变化',
} satisfies TemplateManifest;
