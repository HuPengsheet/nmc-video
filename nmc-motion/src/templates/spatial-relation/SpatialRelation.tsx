import { useCurrentFrame, useVideoConfig } from 'remotion';
import { Stage } from '../../lib/Stage';
import { sampleCamera } from '../../lib/camera';
import {
  AppTile,
  TactileCard,
  SPRING_SNAP,
  SPRING_GENTLE,
  popSpring,
} from '../../lib/tactile';
import { COLORS, FONT_STACK, alpha } from '../../theme';
import type { SpatialRelationProps } from './schema';
import { buildTimeline } from './timeline';

const { ink, accent, paper, canvas } = COLORS;

const CoreMark = () => (
  <svg width="88" height="88" viewBox="0 0 88 88">
    <g fill="none" stroke={paper} strokeWidth="4">
      <circle cx="44" cy="44" r="33" strokeOpacity=".45" />
      <circle cx="44" cy="44" r="22" strokeOpacity=".75" />
      <circle cx="44" cy="44" r="11" />
    </g>
    <path d="M44 44 49 12A33 33 0 0 1 72 26Z" fill={accent} />
    <circle cx="69" cy="25" r="6" fill={paper} />
  </svg>
);

export const SpatialRelation = (props: SpatialRelationProps) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { shots, cues, geometry } = buildTimeline(props);
  const core = popSpring(frame, 14, fps);
  const intro = popSpring(frame + 1, 0, fps, SPRING_GENTLE);
  return (
    <div style={{ fontFamily: FONT_STACK, color: ink }}>
      <Stage camera={sampleCamera(frame, shots)} grid={52} gridAlpha={0.12}>
        {[...geometry.radii].reverse().map((r, i) => {
          const rise = popSpring(frame + 1, (2 - i) * 5, fps, SPRING_GENTLE);
          return (
            <div
              key={r}
              style={{
                position: 'absolute',
                left: -r,
                top: -r,
                width: 2 * r,
                height: 2 * r,
                borderRadius: '50%',
                boxSizing: 'border-box',
                background: `linear-gradient(145deg,${alpha(paper, 0.96 - i * 0.05)},${canvas})`,
                border: `2px solid ${paper}`,
                boxShadow: `0 ${13 - i * 2}px ${30 - i * 3}px ${alpha(ink, 0.12)}, inset 0 -4px 8px ${alpha(ink, 0.035)}`,
                scale: 0.6 + rise * 0.4,
                opacity: rise,
              }}
            >
              {i === 0 && (
                <svg viewBox="0 0 100 100" width="100%" height="100%">
                  <circle
                    cx="50"
                    cy="50"
                    r="47.7"
                    fill="none"
                    stroke={alpha(ink, 0.2)}
                    strokeWidth=".55"
                    strokeDasharray=".17 1.9"
                  />
                </svg>
              )}
            </div>
          );
        })}
        {geometry.labels.map((z, i) => {
          const { start, leave } = cues[i];
          const beam = popSpring(frame, start, fps, SPRING_SNAP);
          const active = Math.max(
            0,
            beam * (1 - popSpring(frame, leave, fps, SPRING_GENTLE)),
          );
          const fraction = (Math.max(frame - start, 0) % 34) / 34;
          return (
            <svg
              key={i}
              width="1"
              height="1"
              style={{
                position: 'absolute',
                overflow: 'visible',
                opacity: active,
              }}
            >
              <line
                x1="0"
                y1="0"
                x2={z.x * beam}
                y2={z.y * beam}
                stroke={accent}
                strokeWidth="4"
                strokeDasharray="1 12"
                strokeLinecap="round"
                strokeDashoffset={-frame}
              />
              <circle
                cx={z.x * fraction}
                cy={z.y * fraction}
                r="7"
                fill={accent}
              />
            </svg>
          );
        })}
        <AppTile
          size={144}
          rotateDeg={-6}
          scaleValue={core}
          opacity={core}
          style={{
            position: 'absolute',
            left: -72,
            top: -72,
            translate: `0 ${-75 * (1 - core)}px`,
          }}
        >
          <CoreMark />
        </AppTile>
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 87,
            translate: '-50% 0',
            background: ink,
            color: paper,
            padding: '7px 22px',
            borderRadius: 24,
            fontSize: 22,
            fontWeight: 700,
            whiteSpace: 'nowrap',
            opacity: core,
          }}
        >
          {props.coreLabel}
        </div>
        {geometry.labels.map((z, i) => {
          const { start, leave } = cues[i];
          const pop = popSpring(frame, start + 6, fps);
          const active = Math.min(
            1,
            Math.max(
              0,
              pop * (1 - popSpring(frame, leave, fps, SPRING_GENTLE)),
            ),
          );
          const pulse = (1 + Math.sin((frame - start) / 5)) / 2;
          return (
            <div key={i}>
              <div
                style={{
                  position: 'absolute',
                  left: z.x - 10,
                  top: z.y - 10,
                  width: 20,
                  height: 20,
                  borderRadius: '50%',
                  background: accent,
                  opacity: pop,
                  boxShadow: `0 0 0 ${(8 + pulse * 15) * active}px ${alpha(accent, 0.16)}`,
                }}
              />
              <TactileCard
                radius={23}
                rotateDeg={(i % 2 === 0 ? -1 : 1) * (3 + 8 * (1 - pop))}
                scaleValue={0.72 + 0.28 * pop}
                opacity={pop}
                style={{
                  position: 'absolute',
                  left: z.labelX - z.w / 2,
                  top: z.labelY - z.h / 2,
                  width: z.w,
                  height: z.h,
                  translate: `${(1 - pop) * -z.x * 0.35}px ${(1 - pop) * -z.y * 0.35}px`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 14,
                  border: `3px solid ${alpha(accent, active)}`,
                  boxShadow: `0 12px 30px ${alpha(ink, 0.13)},0 0 0 ${active * (4 + 4 * pulse)}px ${alpha(accent, 0.13 * active)}`,
                }}
              >
                <span
                  style={{
                    background: accent,
                    color: paper,
                    borderRadius: 24,
                    padding: '8px 12px',
                    fontSize: 20,
                    fontWeight: 800,
                  }}
                >
                  {z.distanceLabel}
                </span>
                <b style={{ fontSize: 28, whiteSpace: 'nowrap' }}>{z.title}</b>
              </TactileCard>
            </div>
          );
        })}
      </Stage>
      <div
        style={{
          position: 'absolute',
          left: 100,
          top: 95,
          maxWidth: 500,
          opacity: intro,
          translate: `0 ${(1 - intro) * 24}px`,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            fontSize: 16,
            letterSpacing: 2,
            fontWeight: 750,
          }}
        >
          <span
            style={{
              width: 12,
              height: 12,
              borderRadius: '50%',
              background: accent,
            }}
          />
          SPATIAL ATLAS
        </div>
        <div
          style={{
            marginTop: 17,
            fontWeight: 800,
            fontSize: 50,
            whiteSpace: 'pre-line',
            lineHeight: 1.16,
          }}
        >
          {props.headline}
        </div>
      </div>
    </div>
  );
};
