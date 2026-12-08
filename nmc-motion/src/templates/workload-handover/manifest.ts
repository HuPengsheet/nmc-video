import type { TemplateManifest } from '../../lib/manifest';

export const manifest = {
  id: 'WorkloadHandover',
  zhName: '工作交接',
  desc: '将堆积的人工任务移交自动化处理。',
  relation: 'R11_state',
  secondaryRelations: ['R3_parallel', 'R5_compare'],
  carrier: 'C1_fullscreen',
  requires: ['text'],
  tempo: 'segment',
  arity: { min: 2, max: 4 },
  layer: { alpha: false, safeZones: ['full'] },
  seam: { supportsZeroHold: false },
  legacyFolder: '03-过程与变化',
} satisfies TemplateManifest;
