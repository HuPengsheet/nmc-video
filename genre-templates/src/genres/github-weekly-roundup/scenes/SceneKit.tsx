import { createContext, useContext, type CSSProperties, type ReactNode } from 'react';
import { useCurrentFrame } from 'remotion';
import { alpha } from '../engine/color';
import { clamp01, easeOutCubic } from '../engine/springs';
import { BrandLogo } from '../styles/tactile-canvas/icons';
import { StickerTag } from '../styles/tactile-canvas/primitives';
import { COLORS, MONO_FONT_STACK } from '../styles/tactile-canvas/tokens';
export type PacedSegmentBase = {
  id: string;
  chapter: string;
  startFrame: number;
  durationFrames: number;
  audioOffsetFrames: number;
  audioDurationFrames: number;
  postHoldFrames: number;
  isChapterStart: boolean;
  /** Shot-local cues with an exclusive end frame. */
  localSubtitles: { text: string; startFrame: number; endFrame: number }[];
};

export const CurrentSegmentContext = createContext<PacedSegmentBase | null>(null);

export const useCurrentSegment = (): PacedSegmentBase => {
  const segment = useContext(CurrentSegmentContext);
  if (!segment) throw new Error('useCurrentSegment must be called inside a weekly roundup shot.');
  return segment;
};

export const muted = alpha(COLORS.ink, 0.61);
export const border = '1px solid ' + alpha(COLORS.ink, 0.14);
export const row: CSSProperties = { display: 'flex', alignItems: 'center', gap: 18 };
export const grid = (columns: string, gap = 28): CSSProperties => ({
  display: 'grid',
  gridTemplateColumns: columns,
  gap,
  alignItems: 'stretch',
  minHeight: 0,
});
export const mono: CSSProperties = { fontFamily: MONO_FONT_STACK, fontVariantNumeric: 'tabular-nums' };
export const ramp = (frame: number, start: number, length: number) => clamp01((frame - start) / length);
export const ease = (frame: number, start: number, length: number) =>
  easeOutCubic(ramp(frame, start, length));

export const Scene = ({
  children,
  style,
  align = 'top',
}: {
  align?: 'top' | 'center';
  children: ReactNode;
  style?: CSSProperties;
}) => (
  <main
    data-safe-content
    style={{
      position: 'absolute',
      left: 120,
      top: 165,
      width: 1680,
      height: 710,
      display: 'flex',
      flexDirection: 'column',
      justifyContent: align === 'top' ? 'flex-start' : 'center',
      gap: 30,
      boxSizing: 'border-box',
      ...style,
    }}
  >
    {children}
  </main>
);

export const Heading = ({
  title,
  detail,
  aside,
}: {
  title: ReactNode;
  detail?: string;
  aside?: ReactNode;
}) => (
  <header
    style={{
      height: 122,
      flexShrink: 0,
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      gap: 30,
    }}
  >
    <div style={{ minWidth: 0 }}>
      <h1
        style={{
          fontSize: 71,
          fontWeight: 900,
          lineHeight: '78px',
          whiteSpace: 'nowrap',
          letterSpacing: '-0.048em',
          margin: 0,
        }}
      >
        {title}
      </h1>
      {detail && (
        <div
          style={{
            fontSize: 26,
            lineHeight: '32px',
            whiteSpace: 'nowrap',
            color: muted,
            marginTop: 12,
            fontWeight: 650,
          }}
        >
          {detail}
        </div>
      )}
    </div>
    {aside}
  </header>
);

export const Rise = ({
  delay = 0,
  children,
  style,
}: {
  delay?: number;
  children: ReactNode;
  style?: CSSProperties;
}) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ minWidth: 0, minHeight: 0, ...style, opacity: ease(frame, delay, 6) }}>{children}</div>
  );
};

export const GlyphTile = ({
  name,
  size = 74,
  dark = false,
}: {
  name: string;
  size?: number;
  dark?: boolean;
}) => (
  <div
    style={{
      display: 'grid',
      placeItems: 'center',
      width: size,
      height: size,
      flexShrink: 0,
      borderRadius: size * 0.24,
      color: dark ? COLORS.paper : COLORS.ink,
      background: dark ? COLORS.ink : alpha(COLORS.ink, 0.065),
    }}
  >
    <BrandLogo name={name} size={size * 0.58} />
  </div>
);

export const Chain = ({
  lines,
  width = 1680,
  height = 450,
  start = 0,
}: {
  lines: string[];
  width?: number;
  height?: number;
  start?: number;
}) => {
  const frame = useCurrentFrame();
  return (
    <svg
      aria-hidden
      viewBox={'0 0 ' + width + ' ' + height}
      width={width}
      height={height}
      style={{ position: 'absolute', inset: 0, overflow: 'visible', pointerEvents: 'none' }}
    >
      {lines.map((line, i) => (
        <g key={line}>
          <path d={line} fill="none" stroke={alpha(COLORS.ink, 0.19)} strokeWidth={3} />
          <path
            d={line}
            pathLength={100}
            fill="none"
            stroke={COLORS.accent}
            strokeWidth={3.5}
            strokeLinecap="round"
            strokeDasharray="11 89"
            strokeDashoffset={-((frame * 1.45 + i * 17) % 100)}
            opacity={ease(frame, start + i * 4, 18)}
          />
        </g>
      ))}
    </svg>
  );
};

export const WindowBar = ({
  label,
  onInk = false,
  right,
}: {
  label: ReactNode;
  onInk?: boolean;
  right?: ReactNode;
}) => (
  <div
    style={{
      ...row,
      justifyContent: 'space-between',
      padding: '19px 25px',
      borderBottom: '1px solid ' + alpha(onInk ? COLORS.paper : COLORS.ink, 0.14),
      fontSize: 20,
      fontWeight: 730,
    }}
  >
    <div style={{ ...row, gap: 11, minWidth: 0 }}>
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          style={{
            width: 9,
            height: 9,
            borderRadius: 99,
            background: alpha(onInk ? COLORS.paper : COLORS.ink, i === 0 ? 0.44 : 0.22),
          }}
        />
      ))}
      <span style={{ marginLeft: 9, whiteSpace: 'nowrap' }}>{label}</span>
    </div>
    {right}
  </div>
);

export const Example = ({ children }: { children: ReactNode }) => (
  <StickerTag variant="paper" fontSize={19} rotateDeg={1.6}>
    {children}
  </StickerTag>
);

// Resolve both the current hint and last addressed page without frame history.
export const useCue = (shot: import('../schema').WeeklyShot) => {
  const frame = useCurrentFrame();
  const { localSubtitles } = useCurrentSegment();
  const index = localSubtitles.findIndex((c) => frame >= c.startFrame && frame < c.endFrame);
  const latest = shot.cueStates
    ?.filter((c) => localSubtitles[c.subtitleIndex]?.startFrame <= frame)
    .sort((a, b) => b.subtitleIndex - a.subtitleIndex)[0];
  const cue =
    shot.cueStates?.find((c) => c.subtitleIndex === index) ??
    (shot.gapBehavior === 'hold' ? latest : undefined);
  return { cue, latest };
};
