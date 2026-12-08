import type { TemplateManifest } from '../../lib/manifest';

export const manifest = {
  id: 'ProportionBreakdown',
  zhName: '占比拆解',
  desc: '环图与进度条展示各项占比。',
  relation: 'R7_part_whole',
  carrier: 'C1_fullscreen',
  requires: ['text', 'numbers'],
  tempo: 'segment',
  arity: { min: 2, max: 5 },
  layer: { alpha: false, safeZones: ['full'] },
  seam: { supportsZeroHold: false },
  legacyFolder: '04-数据与展示',
} satisfies TemplateManifest;
