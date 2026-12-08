import type { TemplateManifest } from '../../lib/manifest';

export const manifest = {
  id: 'ParallelBentoWall',
  zhName: '分格卡墙',
  desc: '分格展示一组并列条目。',
  relation: 'R3_parallel',
  carrier: 'C1_fullscreen',
  requires: ['text'],
  tempo: 'segment',
  arity: { min: 2, max: 6 },
  layer: { alpha: false, safeZones: ['full'] },
  seam: { supportsZeroHold: false },
  legacyFolder: '02-信息关系',
} satisfies TemplateManifest;
