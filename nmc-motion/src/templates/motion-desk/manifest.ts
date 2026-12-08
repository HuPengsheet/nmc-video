import type {TemplateManifest} from '../../lib/manifest';

export const manifest = {
  id: 'MotionDesk',
  zhName: 'AI 动效剪辑台',
  desc: 'C3 画中画剪辑工作台：左侧预览监视器嵌套口播人像，右侧 AI 面板逐项打勾，底部双轨时间轴展开并在监视器内生成高亮字卡、跳动数字与清单章标',
  relation: 'R4_sequence',
  secondaryRelations: ['R11_state', 'R14_mapping'],
  carrier: 'C3_pip',
  requires: ['text'],
  tempo: 'segment',
  arity: {min: 2, max: 4},
  layer: {alpha: false, safeZones: ['full']},
  seam: {supportsZeroHold: true},
  legacyFolder: '03-过程与变化',
} satisfies TemplateManifest;
