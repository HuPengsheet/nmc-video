import type { TemplateManifest } from '../../lib/manifest';

export const manifest = {
  id: 'MosaicMilestoneFan',
  zhName: '马赛克里程碑扇展',
  desc: '卡片墙快速拉远，扫描散开后展开弧形模板卡组，可选显示计数徽章和马赛克里程碑。',
  style: 'tactile-canvas',
  relation: 'R16_metaphor',
  secondaryRelations: ['R3_parallel', 'R7_part_whole'],
  carrier: 'C1_fullscreen',
  requires: ['text', 'numbers'],
  tempo: 'segment',
  arity: { min: 5, max: 7 },
  layer: { alpha: false, safeZones: ['full'] },
  seam: { supportsZeroHold: false },
  legacyFolder: '04-数据与展示',
} satisfies TemplateManifest;
