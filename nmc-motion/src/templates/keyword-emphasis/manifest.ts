import type { TemplateManifest } from '../../lib/manifest';

export const manifest = {
  id: 'KeywordEmphasis',
  zhName: '关键词强调',
  desc: '逐字键帽引出一个重点词。',
  relation: 'R2_define',
  carrier: 'C1_fullscreen',
  requires: ['text'],
  tempo: 'beat',
  arity: { min: 1, max: 1 },
  layer: { alpha: false, safeZones: ['full'] },
  seam: { supportsZeroHold: false },
  legacyFolder: '01-概念与强调',
} satisfies TemplateManifest;
