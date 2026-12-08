import type { TemplateManifest } from '../../lib/manifest';

export const manifest = {
  id: 'ParallelKeycapDock',
  zhName: '并列键帽',
  desc: '一组键帽依次按下，突出各项内容。',
  relation: 'R3_parallel',
  carrier: 'C1_fullscreen',
  requires: ['text'],
  tempo: 'segment',
  arity: { min: 2, max: 6 },
  layer: { alpha: false, safeZones: ['full'] },
  seam: { supportsZeroHold: false },
  legacyFolder: '02-信息关系',
} satisfies TemplateManifest;
