import { SharedElement } from './SharedElements';
import type { CSSProperties, ReactNode } from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { COLORS, alpha } from '../theme';
import { SPRING_POP } from './tactile';

export type EmphasisMode = 'red-ring' | 'sticker-pop' | 'lift-spotlight' | 'shake-hit';

export function useEmphasis(active: boolean, triggerFrame: number, mode: EmphasisMode = 'red-ring') {
  const elapsed = useCurrentFrame() - triggerFrame;
  const { fps } = useVideoConfig();
  const amount = active && elapsed >= 0 ? spring({ frame: elapsed, fps, config: SPRING_POP }) : 0;
  const settled = Math.min(1, amount);
  const shake = active ? interpolate(elapsed / fps, [0, 0.05, 0.11, 0.17, 0.23, 0.3], [0, -9, 7, -4, 2, 0], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
  }) : 0;
  return {
    scale: mode === 'sticker-pop' ? 1 + 0.12 * amount : 1,
    translateY: mode === 'lift-spotlight' ? -12 * amount : 0,
    translateX: mode === 'shake-hit' ? shake : 0,
    rotate: mode === 'sticker-pop' ? -3 * amount : 0,
    ringOpacity: mode === 'red-ring' ? settled : 0,
    dimOpacity: mode === 'lift-spotlight' ? settled * 0.22 : 0,
  };
}

interface EmphasisBoxProps {
  sharedId?: string;
  active: boolean;
  triggerFrame: number;
  mode?: EmphasisMode;
  radius?: number;
  style?: CSSProperties;
  children: ReactNode;
}

export function EmphasisBox({ sharedId, active, triggerFrame, mode, radius = 24, style, children }: EmphasisBoxProps) {
  const motion = useEmphasis(active, triggerFrame, mode);
  const shadows = [
    style?.boxShadow,
    motion.ringOpacity && `0 0 0 4px ${alpha(COLORS.accent, motion.ringOpacity)}`,
    motion.dimOpacity && `0 18px 38px ${alpha(COLORS.ink, motion.dimOpacity)}`,
  ].filter(Boolean).join(', ');
  return <SharedElement id={sharedId} style={{
    ...style, borderRadius: radius, translate: `${motion.translateX}px ${motion.translateY}px`,
    scale: motion.scale, rotate: `${motion.rotate}deg`, boxShadow: shadows || undefined,
  }}>{children}</SharedElement>;
}
