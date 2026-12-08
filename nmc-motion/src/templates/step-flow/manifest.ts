import type { TemplateManifest } from '../../lib/manifest';

export const manifest = {
  id: 'StepFlow',
  zhName: '步骤流程',
  desc: '步骤徽章归队后按执行顺序点亮。',
  relation: 'R4_sequence',
  carrier: 'C1_fullscreen',
  requires: ['text'],
  tempo: 'segment',
  arity: { min: 3, max: 6 },
  layer: { alpha: false, safeZones: ['full'] },
  seam: { supportsZeroHold: false },
  legacyFolder: '03-过程与变化',
} satisfies TemplateManifest;
