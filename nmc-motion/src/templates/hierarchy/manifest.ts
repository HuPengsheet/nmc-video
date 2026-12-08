import type { TemplateManifest } from '../../lib/manifest';

export const manifest = {
  id: 'Hierarchy',
  zhName: '层级结构',
  desc: '根节点展开分支，每个分支带两个叶节点。',
  relation: 'R8_hierarchy',
  carrier: 'C1_fullscreen',
  requires: ['text'],
  tempo: 'segment',
  arity: { min: 2, max: 3 },
  layer: { alpha: false, safeZones: ['full'] },
  seam: { supportsZeroHold: false },
  legacyFolder: '02-信息关系',
} satisfies TemplateManifest;
