import type { TemplateManifest } from '../../lib/manifest';

export const manifest = {
  id: 'TrendChange',
  zhName: '趋势变化',
  desc: '曲线沿数据点展示数值走势。',
  relation: 'R12_trend',
  carrier: 'C1_fullscreen',
  requires: ['text', 'numbers'],
  tempo: 'segment',
  arity: { min: 4, max: 7 },
  layer: { alpha: false, safeZones: ['full'] },
  seam: { supportsZeroHold: false },
  legacyFolder: '04-数据与展示',
} satisfies TemplateManifest;
