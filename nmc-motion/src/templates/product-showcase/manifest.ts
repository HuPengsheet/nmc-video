import type { TemplateManifest } from '../../lib/manifest';

export const manifest = {
  id: 'ProductShowcase',
  zhName: '产品展示',
  desc: '镜头依次聚焦界面上不同位置的功能。',
  relation: 'R2_define',
  carrier: 'C1_fullscreen',
  requires: ['text'],
  tempo: 'segment',
  arity: { min: 3, max: 4 },
  layer: { alpha: false, safeZones: ['full'] },
  seam: { supportsZeroHold: false },
  legacyFolder: '04-数据与展示',
} satisfies TemplateManifest;
