import { z } from 'zod';
import { MILESTONE_PATTERN } from './glyphBitmap';

const cardSchema = z.object({
  code: z.string().min(1).max(8),
  title: z.string().min(1).max(12),
  tag: z.string().min(1).max(18),
  variant: z.enum(['ink', 'paper', 'accent']),
  motif: z.enum(['wave', 'dial', 'bars', 'stickers', 'comparison', 'orbit', 'nodes']),
});

export const mosaicMilestoneFanSchema = z.object({
  counterLabel: z.string().max(14).describe('计数标签，留空隐藏徽章'),
  targetCount: z.number().int().min(1).max(9999999),
  countSuffix: z.string().max(4),
  milestoneText: z.string().regex(MILESTONE_PATTERN, '留空可跳过字形，或输入 1–6 个数字及 + K M B % . -'),
  milestoneCaption: z.string().min(1).max(32),
  showcaseHeadline: z.string().min(1).max(24),
  showcaseBadge: z.string().min(1).max(26),
  cards: z.array(cardSchema).min(5).max(7),
});

export type ShowcaseCard = z.infer<typeof cardSchema>;
export type MosaicMilestoneFanProps = z.infer<typeof mosaicMilestoneFanSchema>;

export const mosaicMilestoneFanDefaults: MosaicMilestoneFanProps = {
  counterLabel: '',
  targetCount: 1000,
  countSuffix: '+',
  milestoneText: '',
  milestoneCaption: '条视频 · 由开源动效模板产出',
  showcaseHeadline: '动效模板 · 全面升级',
  showcaseBadge: '官方动效模板 · 本期全部更新',
  cards: [
    { code: '#01', title: '概念揭晓', tag: '声纹', variant: 'paper', motif: 'wave' },
    { code: '#02', title: '比例拆解', tag: '环图', variant: 'ink', motif: 'dial' },
    { code: '#03', title: '数值对比', tag: '柱图', variant: 'paper', motif: 'bars' },
    { code: '#04', title: '模块归位', tag: '磁吸矩阵', variant: 'ink', motif: 'stickers' },
    { code: '#05', title: '状态切换', tag: '双卡对比', variant: 'accent', motif: 'comparison' },
    { code: '#06', title: '循环反馈', tag: '轨道', variant: 'ink', motif: 'orbit' },
    { code: '#07', title: '层级展开', tag: '节点', variant: 'paper', motif: 'nodes' },
  ],
};
