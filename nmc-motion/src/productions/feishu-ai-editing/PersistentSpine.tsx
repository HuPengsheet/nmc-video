import { useCurrentFrame } from 'remotion';
import { alpha, COLORS, FONT_STACK } from '../../theme';
import { CHAPTERS, FEISHU_VIDEO_FRAMES, SHOTS } from './timeline';

export function PersistentSpine() {
  const frame = useCurrentFrame();
  const active = CHAPTERS.filter(({ start }) => frame >= start).length - 1;
  // Passing panels slip under the top margin while the chapter navigation stays legible.
  const movingPanel = SHOTS.find(({ nextCut, transitionOut }) =>
    transitionOut && ['zoom-into-card', 'push-up', 'whip-left'].includes(transitionOut.kind)
    && frame >= nextCut && frame < nextCut + (transitionOut.durationInFrames ?? 0));
  const age = movingPanel ? frame - movingPanel.nextCut : 0;
  const marginOpacity = movingPanel
    ? Math.min(1, age / 2, ((movingPanel.transitionOut?.durationInFrames ?? 0) - age) / 2) : 0;
  return <>
    {marginOpacity > 0 && <div style={{
      position: 'absolute', inset: '0 0 auto', height: 84, opacity: marginOpacity,
      background: `linear-gradient(to bottom, ${COLORS.canvas} 48px, ${alpha(COLORS.canvas, 0)} 84px)`,
    }} />}
    <div style={{
      position: 'absolute', inset: '0 0 auto', height: 4, background: alpha(COLORS.ink, 0.22),
    }}>
      <div style={{
        width: `${100 * frame / (FEISHU_VIDEO_FRAMES - 1)}%`, height: '100%', background: COLORS.accent,
      }} />
    </div>
    <div style={{
      position: 'absolute', top: 10, left: '50%', translate: '-50% 0', height: 34,
      boxSizing: 'border-box', display: 'flex', alignItems: 'center', padding: '2px 3px',
      gap: 1, borderRadius: 20, background: alpha(COLORS.ink, 0.94),
      border: `1px solid ${alpha(COLORS.paper, 0.24)}`,
      fontFamily: FONT_STACK, fontSize: 16, fontWeight: 650, whiteSpace: 'nowrap',
    }}>
      {CHAPTERS.map(({ label }, index) => <div key={label} style={{
        display: 'flex', alignItems: 'center', gap: 5, padding: '0 9px', height: 26,
        borderRadius: 15, color: index === active ? COLORS.paper : alpha(COLORS.paper, 0.77),
        background: index === active ? COLORS.accent : undefined,
      }}>
        {index < active && <i style={{ width: 5, height: 5, borderRadius: '50%', background: COLORS.accent }} />}
        <span style={{ fontVariantNumeric: 'tabular-nums', fontSize: 13 }}>{String(index + 1).padStart(2, '0')}</span>
        {label}
      </div>)}
    </div>
  </>;
}
