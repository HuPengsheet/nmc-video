import type { TemplateManifest } from '../../lib/manifest';

export const manifest = {
  id: 'ConcurrentExecution',
  zhName: '并发执行',
  desc: '多轨任务按各自起止时间推进并汇合。',
  relation: 'R10_concurrent',
  carrier: 'C1_fullscreen',
  requires: ['text', 'numbers'],
  tempo: 'segment',
  arity: { min: 3, max: 5 },
  layer: { alpha: false, safeZones: ['full'] },
  seam: { supportsZeroHold: false },
  legacyFolder: '03-过程与变化',
} satisfies TemplateManifest;
