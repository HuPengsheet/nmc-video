import { alpha } from '../../engine/color';

/**
 * 片种风格锁定：github-weekly-roundup 只允许使用这一套色值/字体/阴影。
 * 该文件是风格唯一真源，任何组件不得内联色值。
 */
export const COLORS = {
  canvas: '#EBECEF',
  ink: '#1A1F2E',
  accent: '#F14627',
  paper: '#FFFFFF',
  /** GitHub 语义辅助色：仅用于 star / fork 图标，不参与画面主配色 */
  star: '#E3B341',
} as const;

export const FONT_STACK =
  "'Inter Variable', 'Noto Sans CJK SC', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif";

export const MONO_FONT_STACK =
  "ui-monospace, 'SFMono-Regular', 'JetBrains Mono', Menlo, Consolas, monospace";

export const SHADOWS = {
  card: `0 20px 48px ${alpha(COLORS.ink, 0.1)}, 0 4px 12px ${alpha(COLORS.ink, 0.06)}`,
  tile: `0 18px 38px ${alpha(COLORS.ink, 0.16)}, 0 3px 10px ${alpha(COLORS.ink, 0.08)}`,
  sticker: `0 10px 24px ${alpha(COLORS.ink, 0.14)}, 0 2px 6px ${alpha(COLORS.ink, 0.08)}`,
} as const;

export const RADII = { card: 28, tile: 22 } as const;

/** 舞台只关心画布底色与点阵色。 */
export const STAGE_PALETTE = {
  background: COLORS.canvas,
  foreground: COLORS.ink,
} as const;

/** 片种元信息，写进 manifest 与 SPEC，渲染层不读取。 */
export const STYLE_LOCK = {
  id: 'tactile-canvas',
  label: '无限画布 · 实体贴纸风',
  locked: true,
} as const;
