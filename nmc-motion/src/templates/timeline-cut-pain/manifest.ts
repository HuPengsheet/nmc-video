import type {TemplateManifest} from '../../lib/manifest';

export const manifest = {
  id: 'TimelineCutPain',
  zhName: '时间轴手动粗剪痛点',
  desc: '冗长原始波形时间轴标出卡壳停顿、说错重录与语气词，慢速播放头逐刀手切并累积耗时痛点',
  relation: 'R14_mapping',
  secondaryRelations: ['R15_filter'],
  carrier: 'C4_footage',
  requires: ['text', 'video_clip'],
  tempo: 'segment',
  arity: {min: 2, max: 6},
  layer: {alpha: false, safeZones: ['full']},
  seam: {supportsZeroHold: true},
  legacyFolder: '03-过程与变化',
} satisfies TemplateManifest;
