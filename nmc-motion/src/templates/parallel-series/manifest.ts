import type { TemplateManifest } from '../../lib/manifest';

export const manifest = {
  id: 'ParallelSeries',
  zhName: '并列徽章',
  desc: '镜头逐个聚焦并列徽章，再拉远展示全组。',
  relation: 'R3_parallel',
  carrier: 'C1_fullscreen',
  requires: ['text'],
  tempo: 'segment',
  arity: { min: 2, max: 8 },
  layer: { alpha: false, safeZones: ['full'] },
  seam: { supportsZeroHold: false },
  legacyFolder: '02-信息关系',
} satisfies TemplateManifest;
