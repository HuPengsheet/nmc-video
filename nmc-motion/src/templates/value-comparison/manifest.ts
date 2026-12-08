import type { TemplateManifest } from '../../lib/manifest';

export const manifest = {
  id: 'ValueComparison',
  zhName: '数值比较',
  desc: '通过柱体高度比较各项数值。',
  relation: 'R5_compare',
  carrier: 'C1_fullscreen',
  requires: ['text', 'numbers'],
  tempo: 'segment',
  arity: { min: 3, max: 6 },
  layer: { alpha: false, safeZones: ['full'] },
  seam: { supportsZeroHold: false },
  legacyFolder: '04-数据与展示',
} satisfies TemplateManifest;
