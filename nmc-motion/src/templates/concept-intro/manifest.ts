import type { TemplateManifest } from '../../lib/manifest';

export const manifest = {
  id: 'ConceptIntro',
  zhName: '概念介绍',
  desc: '核心徽章依次展开概念的特性卡。',
  relation: 'R2_define',
  carrier: 'C1_fullscreen',
  requires: ['text'],
  tempo: 'segment',
  arity: { min: 2, max: 4 },
  layer: { alpha: false, safeZones: ['full'] },
  seam: { supportsZeroHold: false },
  legacyFolder: '01-概念与强调',
} satisfies TemplateManifest;
