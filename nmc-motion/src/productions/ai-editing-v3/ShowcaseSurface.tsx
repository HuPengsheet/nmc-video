import type { ReactNode } from 'react';
import { AbsoluteFill, Easing, interpolate } from 'remotion';
import { alpha } from '../../lib/color';
import { COLORS, FONT_STACK } from '../../styles/tactile-canvas/theme';

export const easeInOut = Easing.bezier(0.65, 0, 0.35, 1);
export const cueProgress = (frame: number, from: number, until: number, easing = Easing.linear) =>
  interpolate(frame, [from, until], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing });

export function ShowcaseSurface({ children }: { children: ReactNode }) {
  return <AbsoluteFill style={{ background: COLORS.canvas,
    backgroundImage: `radial-gradient(${alpha(COLORS.ink, 0.13)} 1.4px, transparent 1.4px)`,
    backgroundSize: '48px 48px', color: COLORS.ink, fontFamily: FONT_STACK }}>
    {children}
  </AbsoluteFill>;
}

export function WaveBars({ peaks, progress = 0, dark = false }: { peaks: readonly number[]; progress?: number; dark?: boolean }) {
  const width = 900;
  const step = width / Math.max(1, peaks.length);
  return <svg viewBox="0 0 900 68" width="100%" height="100%" preserveAspectRatio="none" aria-hidden>
    <path d="M0 34h900" stroke={alpha(dark ? COLORS.paper : COLORS.ink, 0.22)} />
    {peaks.map((peak, i) => {
      const h = 3 + 58 * peak;
      return <rect key={i} x={i * step + 1} y={(68 - h) / 2} width={Math.max(1, step - 4)} height={h} rx="2"
        fill={i < peaks.length * progress ? COLORS.accent : alpha(dark ? COLORS.paper : COLORS.ink, dark ? 0.66 : 0.38)} />;
    })}
  </svg>;
}

export function CheckMark({ crossed = false }: { crossed?: boolean }) {
  return <svg viewBox="0 0 30 30" width="100%" height="100%" fill="none" aria-hidden>
    <path d={crossed ? 'M9 9l12 12M21 9 9 21' : 'M6 15l6 6L24 9'} stroke="currentColor" strokeWidth="3.6"
      strokeLinecap="round" strokeLinejoin="round" />
  </svg>;
}
