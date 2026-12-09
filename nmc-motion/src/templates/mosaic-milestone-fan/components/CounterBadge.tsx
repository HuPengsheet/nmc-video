import { Easing, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { alpha } from '../../../lib/color';
import { popSpring, TactileCard } from '../../../styles/tactile-canvas/tactile';
import { COLORS, MONO_FONT_STACK, SHADOWS } from '../../../styles/tactile-canvas/theme';
import { clamped, progress, type Timeline } from '../timeline';

type Props = {
  label: string;
  target: number;
  suffix: string;
  timing: Timeline;
};

export const CounterBadge = ({ label, target, suffix, timing }: Props) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const opening = popSpring(frame + 3 * fps / 30, 0, fps);
  const dismiss = progress(frame, timing.scanStart - 0.055 * fps, timing.counterEnd - 1);
  const countRatio = interpolate(frame,
    [0, 0.30 * fps, 0.62 * fps, 1.00 * fps, 1.46 * fps, timing.countComplete],
    [0, 0.018, 0.074, 0.246, 0.612, 1],
    { ...clamped, easing: Easing.in(Easing.quad) },
  );
  const count = Math.max(1, Math.floor(target * countRatio));
  const complete = frame >= timing.countComplete;
  const impact = complete ? popSpring(frame, timing.countComplete, fps) : 0;
  const digits = String(target).length + suffix.length;

  return (
    <div style={{ position: 'absolute', top: 120, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
      <TactileCard
        radius={28}
        scaleValue={(0.86 + 0.14 * opening) * (complete ? 1 + 0.16 * (impact - Math.min(1, impact) ** 3) : 1) * (1 - 0.1 * dismiss)}
        opacity={Math.min(1, opening * 1.9) * (1 - dismiss)}
        style={{
          position: 'relative', minWidth: 320, padding: '12px 26px 15px', border: `7px solid ${COLORS.paper}`,
          backgroundColor: COLORS.canvas, boxShadow: SHADOWS.tile, textAlign: 'center', translate: `0 ${-19 * dismiss}px`,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, color: COLORS.ink, fontWeight: 790, fontSize: 20 }}>
          <span style={{ display: 'inline-block', width: 7, height: 7, borderRadius: '50%', backgroundColor: COLORS.accent }} />
          {label}
        </div>
        <div style={{ lineHeight: 1.03, color: COLORS.ink, fontFamily: MONO_FONT_STACK, fontSize: digits > 8 ? 61 : 74, fontWeight: 850, letterSpacing: '-0.07em' }}>
          {count}{complete && suffix ? <span style={{ color: COLORS.accent, marginLeft: 4 }}>{suffix}</span> : null}
        </div>
        <div style={{
          position: 'absolute', inset: 0, borderRadius: 21, border: `1px solid ${alpha(COLORS.ink, 0.08)}`,
          pointerEvents: 'none',
        }} />
      </TactileCard>
    </div>
  );
};
