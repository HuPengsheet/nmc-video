import type { CSSProperties } from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { useEmphasis } from '../../lib/emphasis';
import { OverlayStage } from '../../lib/OverlayStage';
import { SAFE_ZONES } from '../../lib/safeZones';
import { SPRING_SNAP } from '../../lib/tactile';
import { COLORS, FONT_STACK, MONO_FONT_STACK, alpha } from '../../theme';
import type { ChapterTitleBandProps } from './schema';
import { buildTimeline } from './timeline';

const { paper, ink, accent, canvas } = COLORS;
const line: CSSProperties = { whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' };
const card: CSSProperties = {
  boxSizing: 'border-box', backgroundColor: paper, color: ink,
  boxShadow: `0 4px 0 ${canvas}, 0 8px 0 ${alpha(ink, 0.18)}`,
};
const zones = {
  corner_pill: SAFE_ZONES.top_corner,
  lower_third: SAFE_ZONES.lower_third,
  cta_card: { ...SAFE_ZONES.right_rail, y: 480, height: 360 },
};

function Corner({ props, sweep, pulse }: { props: ChapterTitleBandProps; sweep: number; pulse: number }) {
  const active = Math.min(props.chapterIndex, props.totalChapters) - 1;
  return <div style={{ ...card, display: 'flex', alignItems: 'center', gap: 17, borderRadius: 50,
    padding: '9px 24px 9px 10px', width: 'fit-content', maxWidth: '100%' }}>
    <div style={{ flex: '0 0 68px', height: 68, display: 'grid', placeItems: 'center', borderRadius: '50%',
      backgroundColor: accent, color: paper, fontSize: 32, fontWeight: 850, scale: pulse }}>
      {String(props.chapterIndex).padStart(2, '0')}
    </div>
    <div style={{ minWidth: 0 }}>
      {props.showCornerKicker && <div style={{ ...line, fontFamily: MONO_FONT_STACK, fontSize: 13, fontWeight: 700, letterSpacing: 1.5 }}>{props.kicker}</div>}
      <div style={{ ...line, fontSize: 32, fontWeight: 850, lineHeight: 1.3 }}>{props.title}</div>
      <div style={{ display: 'flex', gap: 5, marginTop: 6 }}>
        {Array.from({ length: props.totalChapters }, (_, index) => <div key={index} style={{
          width: index === active ? 8 + 22 * sweep : 8, height: 7, borderRadius: 5,
          background: index === active ? accent : alpha(ink, 0.23),
        }} />)}
      </div>
    </div>
  </div>;
}

function Lower({ props, sweep }: { props: ChapterTitleBandProps; sweep: number }) {
  const fraction = Math.min(1, props.chapterIndex / props.totalChapters);
  return <div style={{ ...card, position: 'relative', overflow: 'hidden', borderRadius: 18,
    background: ink, color: paper, padding: '11px 20px 16px 27px', border: `5px solid ${paper}`,
    boxShadow: `inset 0 2px 0 ${alpha(paper, 0.16)}, 0 4px 0 ${canvas}, 0 8px 0 ${alpha(ink, 0.18)}` }}>
    <div style={{ position: 'absolute', inset: '0 auto 0 0', width: 9, background: accent }} />
    <div style={{ ...line, fontFamily: MONO_FONT_STACK, fontSize: 17, letterSpacing: 2.2, fontWeight: 700 }}>{props.kicker}</div>
    <div style={{ ...line, fontSize: 37, lineHeight: 1.32, fontWeight: 850 }}>{props.title}</div>
    <div style={{ ...line, color: alpha(paper, 0.76), fontSize: 21 }}>{props.subtitle}</div>
    <div style={{ position: 'absolute', bottom: 0, left: 9, right: 0, height: 5, background: alpha(paper, 0.19) }}>
      <div style={{ height: '100%', background: accent, width: `${100 * fraction * sweep}%` }} />
    </div>
  </div>;
}

function Cta({ props, pulse }: { props: ChapterTitleBandProps; pulse: number }) {
  return <div style={{ ...card, borderRadius: 30, padding: '23px 27px 26px', border: `2px solid ${canvas}` }}>
    <svg aria-hidden width="66" height="59" viewBox="0 0 66 59" style={{ display: 'block' }}>
      <path fill={accent} d="M17 2h32q14 0 14 14v16q0 13-14 13H32L17 57V45Q3 45 3 31V17Q3 2 17 2Z" />
      {[19, 33, 47].map(x => <circle key={x} cx={x} cy={24} r={3.6} fill={paper} />)}
    </svg>
    <div style={{ ...line, fontSize: 37, lineHeight: 1.35, marginTop: 10, fontWeight: 850 }}>{props.title}</div>
    <div style={{ ...line, fontSize: 22, color: alpha(ink, 0.73), marginTop: 5 }}>{props.subtitle}</div>
    <div style={{ ...line, marginTop: 23, padding: '8px 21px', width: 'fit-content', maxWidth: '94%',
      boxSizing: 'border-box', borderRadius: 40, rotate: '-3deg', scale: pulse, color: paper,
      backgroundColor: accent, fontWeight: 800, fontSize: 25, boxShadow: `0 3px 0 ${ink}` }}>{props.ctaPrompt}</div>
  </div>;
}

export function ChapterTitleBand(props: ChapterTitleBandProps) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const timing = buildTimeline(props);
  const zone = zones[props.mode];
  const enter = spring({ frame, fps, config: SPRING_SNAP, durationInFrames: timing.enterDuration });
  const exit = props.exitAnimation ? spring({ frame: timing.duration - 1 - frame, fps,
    config: SPRING_SNAP, durationInFrames: 15 }) : 1;
  const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
  const emphasis = useEmphasis(true, timing.emphasis, 'sticker-pop');
  const pulse = 1 + (emphasis.scale - 1) * interpolate(frame, [32, timing.holdStart], [0.72, 0], clamp);
  const sweep = interpolate(frame, [19, timing.holdStart], [0, 1], clamp);
  const isCta = props.mode === 'cta_card';
  const offset = (1 - enter * exit) * zone.width * (isCta ? 1 : -1);

  return <OverlayStage previewBackdrop={props.previewBackdrop} showSafeGuides={props.showSafeGuides}>
    <div style={{ position: 'absolute', left: zone.x, top: zone.y, width: zone.width, height: zone.height,
      overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: isCta ? 'flex-end' : 'flex-start',
      fontFamily: FONT_STACK }}>
      <div style={{ width: isCta ? 464 : 500, margin: '0 8px', translate: `${offset}px 0` }}>
        {props.mode === 'corner_pill' && <Corner props={props} sweep={sweep} pulse={pulse} />}
        {props.mode === 'lower_third' && <Lower props={props} sweep={sweep} />}
        {isCta && <Cta props={props} pulse={pulse} />}
      </div>
    </div>
  </OverlayStage>;
}
