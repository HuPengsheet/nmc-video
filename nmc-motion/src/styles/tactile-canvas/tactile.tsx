import { CSSProperties, ReactNode } from 'react';
import { spring } from 'remotion';
import { SharedElement } from '../../lib/SharedElements';
import { alpha } from '../../lib/color';
import { useStyle } from '../context';
import type { SpringPreset } from '../types';
import { SHADOWS, SPRINGS } from './theme';

/**
 * `tactile-canvas` 私有实体材质原语与弹性参数。
 * 厚白模切贴纸描边、双层柔影与微倾角属于本风格资产，不强加给其他风格。
 */

export const SPRING_POP = SPRINGS.pop;
export const SPRING_SNAP = SPRINGS.snap;
export const SPRING_GENTLE = SPRINGS.gentle;

export const popSpring = (
  frame: number,
  delay: number,
  fps = 30,
  config: SpringPreset = SPRING_POP,
) =>
  spring({
    frame: Math.max(0, frame - delay),
    fps,
    config,
  });

export const SHADOW_CARD = SHADOWS.card;
export const SHADOW_TILE = SHADOWS.tile;
export const SHADOW_STICKER = SHADOWS.sticker;

type AppTileProps = {
  size?: number;
  variant?: 'ink' | 'accent' | 'paper';
  badge?: string;
  rotateDeg?: number;
  scaleValue?: number;
  opacity?: number;
  sharedId?: string;
  style?: CSSProperties;
  children: ReactNode;
};

/**
 * 标志性「元素方块徽章」：厚白贴纸描边 + 柔影 + 圆角实体色块。
 */
export const AppTile = ({
  size = 160,
  variant = 'ink',
  badge,
  rotateDeg = 0,
  scaleValue = 1,
  opacity = 1,
  sharedId,
  style,
  children,
}: AppTileProps) => {
  const { palette, fontStack, shadows } = useStyle();
  const bg =
    variant === 'accent'
      ? palette.accent
      : variant === 'paper'
        ? palette.surface
        : palette.foreground;
  const fg = variant === 'paper' ? palette.foreground : palette.surface;
  const radius = Math.round(size * 0.22);
  const borderW = Math.max(6, Math.round(size * 0.06));

  return (
    <SharedElement
      id={sharedId}
      style={{
        position: 'relative',
        width: size,
        height: size,
        borderRadius: radius,
        backgroundColor: bg,
        color: fg,
        border: `${borderW}px solid ${palette.surface}`,
        boxShadow: shadows.elevation2,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: fontStack,
        fontWeight: 800,
        rotate: `${rotateDeg}deg`,
        scale: `${scaleValue}`,
        opacity,
        boxSizing: 'border-box',
        ...style,
      }}
    >
      {badge ? (
        <span
          style={{
            position: 'absolute',
            left: Math.round(size * 0.11),
            top: Math.round(size * 0.09),
            fontSize: Math.max(14, Math.round(size * 0.11)),
            fontWeight: 700,
            color: alpha(fg, 0.56),
            letterSpacing: '-0.02em',
            lineHeight: 1,
          }}
        >
          {badge}
        </span>
      ) : null}
      {children}
    </SharedElement>
  );
};

type StickerTagProps = {
  variant?: 'accent' | 'paper' | 'ink';
  rotateDeg?: number;
  scaleValue?: number;
  opacity?: number;
  fontSize?: number;
  sharedId?: string;
  style?: CSSProperties;
  children: ReactNode;
};

/**
 * 微倾角实体贴纸标签：厚白外框 + 柔影，像贴在桌面上的真实贴纸。
 */
export const StickerTag = ({
  variant = 'accent',
  rotateDeg = -2.5,
  scaleValue = 1,
  opacity = 1,
  fontSize = 26,
  sharedId,
  style,
  children,
}: StickerTagProps) => {
  const { palette, fontStack, shadows } = useStyle();
  const bg =
    variant === 'accent'
      ? palette.accent
      : variant === 'ink'
        ? palette.foreground
        : palette.surface;
  const fg = variant === 'paper' ? palette.foreground : palette.surface;

  return (
    <SharedElement
      id={sharedId}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: `${Math.round(fontSize * 0.36)}px ${Math.round(fontSize * 0.72)}px`,
        borderRadius: Math.round(fontSize * 0.45),
        backgroundColor: bg,
        color: fg,
        border: `5px solid ${palette.surface}`,
        boxShadow: shadows.elevation3,
        fontFamily: fontStack,
        fontSize,
        fontWeight: 800,
        letterSpacing: '-0.02em',
        lineHeight: 1.1,
        whiteSpace: 'nowrap',
        rotate: `${rotateDeg}deg`,
        scale: `${scaleValue}`,
        opacity,
        ...style,
      }}
    >
      {children}
    </SharedElement>
  );
};

type TactileCardProps = {
  variant?: 'paper' | 'ink';
  radius?: number;
  rotateDeg?: number;
  scaleValue?: number;
  opacity?: number;
  sharedId?: string;
  style?: CSSProperties;
  children: ReactNode;
};

/**
 * 实体桌面卡片容器：纯白或深蓝圆角卡 + 柔影，可带俏皮微倾角。
 */
export const TactileCard = ({
  variant = 'paper',
  radius,
  rotateDeg = 0,
  scaleValue = 1,
  opacity = 1,
  sharedId,
  style,
  children,
}: TactileCardProps) => {
  const { palette, fontStack, shadows, radii } = useStyle();
  return (
    <SharedElement
      id={sharedId}
      style={{
        borderRadius: radius ?? radii.card,
        backgroundColor: variant === 'ink' ? palette.foreground : palette.surface,
        color: variant === 'ink' ? palette.surface : palette.foreground,
        border:
          variant === 'ink'
            ? `6px solid ${palette.surface}`
            : `1px solid ${alpha(palette.foreground, 0.08)}`,
        boxShadow: shadows.elevation1,
        fontFamily: fontStack,
        rotate: `${rotateDeg}deg`,
        scale: `${scaleValue}`,
        opacity,
        boxSizing: 'border-box',
        ...style,
      }}
    >
      {children}
    </SharedElement>
  );
};
