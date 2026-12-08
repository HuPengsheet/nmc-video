import { SharedElement } from '../../lib/SharedElements';
import type { CSSProperties } from 'react';
import { spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { OverlayStage } from '../../lib/OverlayStage';
import { useEmphasis } from '../../lib/emphasis';
import { SAFE_ZONES } from '../../lib/safeZones';
import { popSpring, SHADOW_STICKER, SHADOW_TILE, SPRING_SNAP } from '../../lib/tactile';
import { alpha, COLORS, FONT_STACK } from '../../theme';
import type { OverlayKeywordCardProps } from './schema';
import { buildTimeline } from './timeline';

const singleLine: CSSProperties = { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' };

function Spark() {
  return <svg width="45" height="45" viewBox="0 0 48 48" aria-hidden>
    <path d="M20 6Q22 20 36 23Q23 26 20 41Q17 26 4 23Q17 20 20 6Z" fill={COLORS.paper}/>
    <path d="M37 1L39 8L46 10L39 12L37 19L35 12L28 10L35 8Z" fill={COLORS.accent}/>
  </svg>;
}

function Metric({ props, fill }: { props: OverlayKeywordCardProps; fill: number }) {
  const value = fill >= 1 ? props.metricValue : Number((props.metricValue * fill).toFixed(Number.isInteger(props.metricValue) ? 0 : 2));
  return <>
    <div style={{ ...singleLine, fontSize: 25, fontWeight: 850, color: COLORS.ink }}>{props.title}</div>
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) auto', alignItems: 'center', gap: 8 }}>
      <div style={{ ...singleLine, color: COLORS.accent, lineHeight: 1.16, fontWeight: 900, fontVariantNumeric: 'tabular-nums',
        fontSize: Math.min(106, 345 / Math.max(1, String(props.metricValue).length + props.metricSuffix.length * 0.6)) }}>
        {value}<span style={{ fontSize: '0.48em', marginLeft: 3 }}>{props.metricSuffix}</span>
      </div>
      <div style={{ ...singleLine, maxWidth: 130, boxSizing: 'border-box',
        rotate: '3deg', border: `4px solid ${COLORS.paper}`, borderRadius: 18, background: COLORS.ink,
        color: COLORS.paper, padding: '5px 14px', boxShadow: SHADOW_STICKER, fontWeight: 800, fontSize: 22 }}>
        {props.metricDelta}
      </div>
    </div>
    <div style={{ borderRadius: 12, height: 18, padding: 3, backgroundColor: COLORS.canvas,
      boxShadow: `inset 0 2px 4px ${alpha(COLORS.ink, 0.2)}` }}>
      <div style={{ height: '100%', width: `${100 * fill * props.metricProgress}%`, borderRadius: 9, background: COLORS.accent }} />
    </div>
  </>;
}

function Checklist({ items, frame, fps }: { items: string[]; frame: number; fps: number }) {
  const active = Math.min(items.length - 1, Math.floor((frame - 8) / 6));
  return <div style={{ display: 'grid', gap: 8 }}>
    {items.map((item, index) => {
      const reveal = popSpring(frame, 8 + 6 * index, fps);
      const selected = active === index;
      return <div key={index} style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '10px 15px',
        borderRadius: 18, background: selected ? COLORS.ink : COLORS.paper, color: selected ? COLORS.paper : COLORS.ink,
        boxShadow: `0 2px 5px ${alpha(COLORS.ink, 0.12)}`, opacity: Math.min(1, reveal),
        translate: `${(1 - reveal) * 24}px 0` }}>
        <svg width="36" height="36" viewBox="0 0 36 36" style={{ flexShrink: 0, scale: reveal }}>
          <circle cx="18" cy="18" r="18" fill={COLORS.accent}/>
          <path d="m9 18 6 6 12-13" fill="none" stroke={COLORS.paper} strokeWidth="4" strokeLinecap="round"
            strokeLinejoin="round" pathLength="1" strokeDasharray="1" strokeDashoffset={1 - Math.min(1, reveal)}/>
        </svg>
        <span style={{ ...singleLine, fontSize: 27, fontWeight: 800 }}>{item}</span>
      </div>;
    })}
  </div>;
}

export function OverlayKeywordCard(props: OverlayKeywordCardProps) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const timing = buildTimeline(props);
  const entrance = spring({ frame, fps, durationInFrames: timing.entranceFrames, config: SPRING_SNAP });
  const exit = props.exitAnimation ? spring({ frame: frame - timing.exitStart, fps, durationInFrames: 15,
    config: { ...SPRING_SNAP, overshootClamping: true }, durationRestThreshold: 0.001 }) : 0;
  const beat = useEmphasis(true, timing.emphasis, 'sticker-pop');
  const fill = spring({ frame: frame - 8, fps, durationInFrames: 32, config: { damping: 24, overshootClamping: true } });
  const dark = props.variant === 'keyword';
  const rail = SAFE_ZONES[props.side === 'left' ? 'left_rail' : 'right_rail'];
  return <OverlayStage previewBackdrop={props.previewBackdrop} showSafeGuides={props.showSafeGuides}>
    <div style={{ position: 'absolute', left: rail.x + 10, top: rail.y, width: rail.width - 20, height: rail.height,
      overflow: 'hidden', display: 'grid', placeItems: 'center', fontFamily: FONT_STACK }}>
      <SharedElement id="overlay-keyword-card" style={{ position: 'relative', width: 414, boxSizing: 'border-box', padding: '52px 23px 25px',
        background: dark ? COLORS.ink : props.variant === 'metric' ? COLORS.paper : COLORS.canvas,
        color: dark ? COLORS.paper : COLORS.ink, borderRadius: 32, border: `6px solid ${COLORS.paper}`,
        boxShadow: `${SHADOW_TILE}, inset 0 -4px 0 ${alpha(dark ? COLORS.paper : COLORS.ink, 0.09)}`,
        opacity: Math.min(1, entrance) * (1 - exit), scale: 0.82 + 0.18 * entrance - 0.14 * exit,
        translate: `${(props.side === 'left' ? -1 : 1) * (1 - entrance + exit) * 23}px 0` }}>
        <div style={{ ...singleLine, position: 'absolute', top: -16, left: 22, maxWidth: 265,
          backgroundColor: COLORS.accent, color: COLORS.paper, padding: '5px 16px 7px', fontSize: 23, fontWeight: 850,
          border: `5px solid ${COLORS.paper}`, borderRadius: 19, boxShadow: SHADOW_STICKER,
          rotate: `${-2 + beat.rotate}deg`, scale: beat.scale }}>{props.kicker}</div>
        {dark && <>
          <div style={{ position: 'absolute', top: 9, right: 16 }}><Spark/></div>
          <div style={{ ...singleLine, fontSize: Math.min(60, 345 / Math.max(1, [...props.title].length)), fontWeight: 900,
            lineHeight: 1.32, letterSpacing: '-0.04em' }}>{props.title}</div>
          <div style={{ width: 62 + 50 * fill, height: 8, borderRadius: 5, margin: '14px 0', background: COLORS.accent }} />
          <div style={{ ...singleLine, fontSize: 24, fontWeight: 650, color: COLORS.canvas }}>{props.subtitle}</div>
        </>}
        {props.variant === 'metric' && <Metric props={props} fill={fill}/>}
        {props.variant === 'checklist' && <Checklist items={props.items} frame={frame} fps={fps}/>}
      </SharedElement>
    </div>
  </OverlayStage>;
}
