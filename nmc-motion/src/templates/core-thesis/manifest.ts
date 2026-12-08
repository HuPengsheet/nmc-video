import type { TemplateManifest } from '../../lib/manifest';

export const manifest = {
  id: 'CoreThesis',
  zhName: '核心论点',
  desc: '多张论据卡汇入主论点卡。',
  relation: 'R2_define',
  carrier: 'C1_fullscreen',
  requires: ['text'],
  tempo: 'segment',
  arity: { min: 2, max: 4 },
  layer: { alpha: false, safeZones: ['full'] },
  seam: { supportsZeroHold: false },
  legacyFolder: '01-概念与强调',
} satisfies TemplateManifest;
