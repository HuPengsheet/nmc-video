import type { CSSProperties, ReactNode } from 'react';
import { alpha } from '../../engine/color';
import { COLORS, FONT_STACK, MONO_FONT_STACK, RADII, SHADOWS } from './tokens';

type PanelProps = {
  variant?: 'paper' | 'ink';
  radius?: number;
  rotateDeg?: number;
  style?: CSSProperties;
  children: ReactNode;
};

/** 实体桌面卡片：纯白或深蓝圆角卡 + 柔影。 */
export const Panel = ({
  variant = 'paper',
  radius = RADII.card,
  rotateDeg = 0,
  style,
  children,
}: PanelProps) => (
  <div
    style={{
      borderRadius: radius,
      backgroundColor: variant === 'ink' ? COLORS.ink : COLORS.paper,
      color: variant === 'ink' ? COLORS.paper : COLORS.ink,
      border:
        variant === 'ink'
          ? `6px solid ${COLORS.paper}`
          : `1px solid ${alpha(COLORS.ink, 0.08)}`,
      boxShadow: SHADOWS.card,
      fontFamily: FONT_STACK,
      rotate: `${rotateDeg}deg`,
      boxSizing: 'border-box',
      ...style,
    }}
  >
    {children}
  </div>
);

type StickerTagProps = {
  variant?: 'accent' | 'paper' | 'ink';
  rotateDeg?: number;
  fontSize?: number;
  style?: CSSProperties;
  children: ReactNode;
};

/** 微倾角实体贴纸标签。 */
export const StickerTag = ({
  variant = 'accent',
  rotateDeg = -2.5,
  fontSize = 26,
  style,
  children,
}: StickerTagProps) => {
  const bg =
    variant === 'accent' ? COLORS.accent : variant === 'ink' ? COLORS.ink : COLORS.paper;
  const fg = variant === 'paper' ? COLORS.ink : COLORS.paper;
  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: `${Math.round(fontSize * 0.36)}px ${Math.round(fontSize * 0.72)}px`,
        borderRadius: Math.round(fontSize * 0.45),
        backgroundColor: bg,
        color: fg,
        border: `5px solid ${COLORS.paper}`,
        boxShadow: SHADOWS.sticker,
        fontFamily: FONT_STACK,
        fontSize,
        fontWeight: 800,
        letterSpacing: '-0.02em',
        lineHeight: 1.1,
        whiteSpace: 'nowrap',
        rotate: `${rotateDeg}deg`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

type KickerProps = {
  children: ReactNode;
  color?: string;
  style?: CSSProperties;
};

/** 小号等宽标签：给画面一个"章节/来源"的定位。 */
export const Kicker = ({ children, color = COLORS.ink, style }: KickerProps) => (
  <div
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 14,
      fontFamily: MONO_FONT_STACK,
      fontSize: 24,
      fontWeight: 600,
      letterSpacing: '0.16em',
      textTransform: 'uppercase',
      color: alpha(color, 0.62),
      ...style,
    }}
  >
    <span
      style={{
        width: 14,
        height: 14,
        borderRadius: 4,
        backgroundColor: COLORS.accent,
        display: 'inline-block',
      }}
    />
    {children}
  </div>
);

type ChipProps = {
  accent?: boolean;
  style?: CSSProperties;
  children: ReactNode;
};

/** 小圆角信息胶囊（Public / 语言 / License）。 */
export const Chip = ({ accent = false, style, children }: ChipProps) => (
  <div
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 10,
      padding: '10px 20px',
      borderRadius: 999,
      border: `2px solid ${alpha(accent ? COLORS.accent : COLORS.ink, 0.18)}`,
      backgroundColor: accent ? alpha(COLORS.accent, 0.08) : 'transparent',
      color: accent ? COLORS.accent : alpha(COLORS.ink, 0.72),
      fontFamily: FONT_STACK,
      fontSize: 22,
      fontWeight: 700,
      letterSpacing: '-0.01em',
      whiteSpace: 'nowrap',
      ...style,
    }}
  >
    {children}
  </div>
);

export const CheckPill = ({children, dark = false}: {children: ReactNode; dark?: boolean}) => (
  <Chip style={{fontSize: 20, padding: '8px 15px', color: dark ? COLORS.paper : COLORS.ink,
    borderColor: alpha(dark ? COLORS.paper : COLORS.ink, 0.22)}}>
    <svg aria-hidden width="20" height="20" viewBox="0 0 20 20" fill="none">
      <path d="m4 10 4 4 8-8" stroke={COLORS.accent} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>{children}
  </Chip>
);

export const CursorPointer = ({ x, y, click = 0, size = 56 }: {
  x: number; y: number; click?: number; size?: number;
}) => (
  <div aria-hidden style={{position: 'absolute', left: x, top: y, zIndex: 5, pointerEvents: 'none'}}>
    {click > 0 && <div style={{
      position: 'absolute', left: -19, top: -18, width: 44, height: 44, borderRadius: 999,
      scale: 0.65 + click * 1.15, opacity: 1 - click, border: '3px solid ' + COLORS.accent,
    }} />}
    <svg width={size} height={size} viewBox="0 0 40 44" style={{
      filter: 'drop-shadow(0 3px 3px ' + alpha(COLORS.ink, 0.25) + ')'}}>
      <path d="M3 2.5 34 24l-13.6 2.1L14.7 40z" fill={COLORS.ink}
        stroke={COLORS.paper} strokeWidth="3.1" strokeLinejoin="round" />
    </svg>
  </div>
);
