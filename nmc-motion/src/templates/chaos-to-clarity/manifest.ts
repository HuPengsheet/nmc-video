import type {TemplateManifest} from '../../lib/manifest';

export const manifest = {
  id: 'ChaosToClarity',
  zhName: '绕晕迷宫到清晰动画',
  desc: '视觉隐喻模板（R16）：先用纠缠迷宫与旋转杂乱标签表现抽象内容绕晕痛点，再经 AI 脉冲一键理清为清晰结构卡片',
  relation: 'R16_metaphor',
  secondaryRelations: ['R11_state'],
  carrier: 'C1_fullscreen',
  requires: ['text'],
  tempo: 'segment',
  arity: {min: 2, max: 4},
  layer: {alpha: false, safeZones: ['full']},
  seam: {supportsZeroHold: true},
  legacyFolder: '03-过程与变化',
} satisfies TemplateManifest;
