import type { TemplateManifest } from '../../lib/manifest';

export const manifest = {
  id: 'Comparison',
  zhName: '左右对比',
  desc: '两列文字逐行对照差异。',
  relation: 'R5_compare',
  carrier: 'C1_fullscreen',
  requires: ['text'],
  tempo: 'segment',
  arity: { min: 2, max: 4 },
  layer: { alpha: false, safeZones: ['full'] },
  seam: { supportsZeroHold: false },
  legacyFolder: '02-信息关系',
} satisfies TemplateManifest;
