import type { TemplateManifest } from '../../lib/manifest';

export const manifest = {
  id: 'SpatialRelation',
  zhName: '空间关系',
  desc: '同心圆盘按圈层与角度定位区域。',
  relation: 'R13_spatial',
  carrier: 'C1_fullscreen',
  requires: ['text', 'numbers'],
  tempo: 'segment',
  arity: { min: 3, max: 5 },
  layer: { alpha: false, safeZones: ['full'] },
  seam: { supportsZeroHold: false },
  legacyFolder: '04-数据与展示',
} satisfies TemplateManifest;
