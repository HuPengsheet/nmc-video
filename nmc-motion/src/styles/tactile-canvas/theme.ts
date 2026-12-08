import { alpha } from '../../lib/color';
import type { StylePack } from '../types';

/**
 * 私有风格包 #1：tactile-canvas（冷灰点阵无限画布 + 实体模切贴纸风）。
 * 所有色值、材质阴影、字体与弹性手感仅在本文件内定义。
 */
export const COLORS = {
  canvas: '#EBECEF', // 冷灰大面积画布底色
  ink: '#1A1F2E', // 深墨蓝：结构、面板、图标与主文字
  accent: '#F14627', // 橙红点睛：当前焦点、关键数值、贴纸标签
  paper: '#FFFFFF', // 纯白纸面：卡片底色、深底文字、厚白模切描边
} as const;

export const FONT_STACK =
  "'Inter Variable', 'Noto Sans CJK SC', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif";

export const MONO_FONT_STACK =
  "ui-monospace, 'SFMono-Regular', 'JetBrains Mono', Menlo, Consolas, monospace";

export const SPRINGS = {
  pop: { damping: 13, stiffness: 190, mass: 0.85 },
  snap: { damping: 16, stiffness: 220, mass: 0.8 },
  gentle: { damping: 18, stiffness: 120, mass: 1.0 },
} as const;

export const SHADOWS = {
  card: `0 20px 48px ${alpha(COLORS.ink, 0.1)}, 0 4px 12px ${alpha(COLORS.ink, 0.06)}`,
  tile: `0 18px 38px ${alpha(COLORS.ink, 0.16)}, 0 3px 10px ${alpha(COLORS.ink, 0.08)}`,
  sticker: `0 10px 24px ${alpha(COLORS.ink, 0.14)}, 0 2px 6px ${alpha(COLORS.ink, 0.08)}`,
} as const;

export const tactileCanvasStyle: StylePack = {
  id: 'tactile-canvas',
  name: 'Tactile Canvas',
  zhName: '无限画布 · 实体贴纸风',
  description: '冷灰点阵无限画布 + 深墨蓝结构 + 克制橙红点睛 + 厚白边模切贴纸与物理弹簧动势',
  specPath: 'src/styles/tactile-canvas/STYLE.md',
  palette: {
    background: COLORS.canvas,
    foreground: COLORS.ink,
    accent: COLORS.accent,
    surface: COLORS.paper,
  },
  fontStack: FONT_STACK,
  monoFontStack: MONO_FONT_STACK,
  springs: SPRINGS,
  shadows: {
    elevation1: SHADOWS.card,
    elevation2: SHADOWS.tile,
    elevation3: SHADOWS.sticker,
  },
  radii: {
    card: 28,
  },
  surface: {
    dotPattern: true,
    gridSize: 96,
    gridAlpha: 0.15,
  },
};
