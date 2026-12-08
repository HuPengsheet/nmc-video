import type {TemplateManifest} from '../../lib/manifest';

export const manifest = {
  id: 'MappedCutDemo',
  zhName: '文稿映射与智能粗剪',
  desc: '语音文稿↔时间轴波形一一对应映射，自动标红剪除停顿语气词，多遍重录择优保留',
  relation: 'R14_mapping',
  secondaryRelations: ['R15_filter'],
  carrier: 'C1_fullscreen',
  requires: ['text', 'pairs'],
  tempo: 'segment',
  arity: {min: 2, max: 6},
  layer: {alpha: false, safeZones: ['full']},
  seam: {supportsZeroHold: true},
  legacyFolder: '03-过程与变化',
} satisfies TemplateManifest;
