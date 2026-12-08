import type { TemplateManifest } from '../../lib/manifest';

export const manifest = {
  id: 'PartToWhole',
  zhName: '部分与整体',
  desc: '散落的模块拼合到一个整体托盘。',
  relation: 'R7_part_whole',
  carrier: 'C1_fullscreen',
  requires: ['text'],
  tempo: 'segment',
  arity: { min: 3, max: 5 },
  layer: { alpha: false, safeZones: ['full'] },
  seam: { supportsZeroHold: false },
  legacyFolder: '02-信息关系',
} satisfies TemplateManifest;
