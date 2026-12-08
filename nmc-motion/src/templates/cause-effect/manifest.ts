import type { TemplateManifest } from '../../lib/manifest';

export const manifest = {
  id: 'CauseEffect',
  zhName: '因果关系',
  desc: '多项原因经催化节点导向结果。',
  relation: 'R6_cause',
  carrier: 'C1_fullscreen',
  requires: ['text'],
  tempo: 'segment',
  arity: { min: 2, max: 4 },
  layer: { alpha: false, safeZones: ['full'] },
  seam: { supportsZeroHold: false },
  legacyFolder: '02-信息关系',
} satisfies TemplateManifest;
