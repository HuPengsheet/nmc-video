import type { TemplateManifest } from '../../lib/manifest';

export const manifest = {
  id: 'StateChange',
  zhName: '状态切换',
  desc: '设备卡逐一切换并展开各阶段状态。',
  relation: 'R11_state',
  carrier: 'C1_fullscreen',
  requires: ['text'],
  tempo: 'segment',
  arity: { min: 3, max: 4 },
  layer: { alpha: false, safeZones: ['full'] },
  seam: { supportsZeroHold: false },
  legacyFolder: '03-过程与变化',
} satisfies TemplateManifest;
