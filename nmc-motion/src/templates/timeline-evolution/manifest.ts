import type { TemplateManifest } from '../../lib/manifest';

export const manifest = {
  id: 'TimelineEvolution',
  zhName: '时间演进',
  desc: '按年代展示多个阶段的变化。',
  relation: 'R4_sequence',
  carrier: 'C1_fullscreen',
  requires: ['text', 'numbers'],
  tempo: 'segment',
  arity: { min: 3, max: 5 },
  layer: { alpha: false, safeZones: ['full'] },
  seam: { supportsZeroHold: false },
  legacyFolder: '03-过程与变化',
} satisfies TemplateManifest;
