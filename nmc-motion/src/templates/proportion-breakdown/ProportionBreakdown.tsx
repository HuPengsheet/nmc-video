import { useCurrentFrame, useVideoConfig } from 'remotion';
import { sampleCamera, travelRoll } from '../../lib/camera';
import { Stage } from '../../lib/Stage';
import { TactileCard, popSpring } from '../../lib/tactile';
import { COLORS, FONT_STACK, alpha } from '../../theme';
import type { ProportionBreakdownProps } from './schema';
import { buildTimeline } from './timeline';

const fills = [
  COLORS.accent,
  COLORS.ink,
  alpha(COLORS.ink, 0.35),
  alpha(COLORS.ink, 0.14),
  alpha(COLORS.ink, 0.55),
];

export const ProportionBreakdown = (props: ProportionBreakdownProps) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { data, cues, shots, travels } = buildTimeline(props);
  const entry = popSpring(frame, 0, fps);
  const leadIndex = data.findIndex((s) => s.rank === 0);
  const lead = data[leadIndex];
  const count = Math.min(1, popSpring(frame, cues[leadIndex].arrive, fps));
  const rowHeight = Math.min(112, (560 - (data.length - 1) * 17) / data.length);
  const stackHeight = rowHeight * data.length + (data.length - 1) * 17;
  return (
    <Stage
      camera={sampleCamera(frame, shots)}
      roll={travelRoll(frame, travels, 0.32)}
      grid={38}
      gridAlpha={0.09}
    >
      <h1
        style={{
          position: 'absolute',
          left: 272,
          top: 110,
          margin: 0,
          width: 1240,
          fontFamily: FONT_STACK,
          color: COLORS.ink,
          fontSize: 48,
          lineHeight: 1.15,
          whiteSpace: 'pre-line',
          opacity: entry,
        }}
      >
        {props.headline}
      </h1>
      <TactileCard
        rotateDeg={-1.2 - 3 * (1 - entry)}
        opacity={entry}
        scaleValue={0.94 + 0.06 * entry}
        style={{
          position: 'absolute',
          left: 270,
          top: 300,
          width: 560,
          height: 560,
          display: 'grid',
          placeItems: 'center',
          translate: `0 ${48 * (1 - entry)}px`,
        }}
      >
        <svg
          width={460}
          height={460}
          viewBox="0 0 460 460"
          style={{ rotate: '-90deg' }}
        >
          <circle
            cx={230}
            cy={230}
            r={178}
            fill="none"
            stroke={alpha(COLORS.ink, 0.05)}
            strokeWidth={70}
          />
          {data.map((s, i) => {
            const sweep = popSpring(frame, cues[i].arrive, fps, {
              stiffness: 105,
              damping: 14,
              mass: 1,
            });
            const gap = Math.min(0.85, s.length * 0.12);
            const span = (s.length - gap) * Math.min(1, sweep);
            return (
              <circle
                key={i}
                cx={230}
                cy={230}
                r={178}
                pathLength={100}
                fill="none"
                stroke={fills[s.rank]}
                strokeWidth={70 + 26 * (sweep - 1) * Math.min(1, sweep)}
                strokeDasharray={`${span} 100`}
                strokeDashoffset={-s.start - gap / 2}
              />
            );
          })}
        </svg>
        <div
          style={{ position: 'absolute', textAlign: 'center', maxWidth: 260 }}
        >
          <b
            style={{
              fontSize: 78,
              lineHeight: 1.15,
              color: COLORS.accent,
              letterSpacing: '-0.06em',
            }}
          >
            {count > 0.999 ? lead.percent : Math.round(lead.percent * count)}
            <span style={{ fontSize: 38 }}>%</span>
          </b>
          <div style={{ fontSize: 26, fontWeight: 700, marginTop: 8 }}>
            {lead.label}
          </div>
        </div>
      </TactileCard>
      {data.map((s, i) => {
        const pop = popSpring(frame, cues[i].arrive, fps);
        const active = s.rank === 0;
        const fill = fills[s.rank];
        return (
          <TactileCard
            key={i}
            radius={22}
            opacity={pop}
            rotateDeg={(i % 2 ? -4 : 4) * (1 - pop)}
            style={{
              position: 'absolute',
              left: 930,
              top: 580 - stackHeight / 2 + i * (rowHeight + 17),
              width: 700,
              height: rowHeight,
              translate: `${75 * (1 - pop)}px 0`,
              padding: '14px 30px',
              display: 'flex',
              alignItems: 'center',
              gap: 20,
              border: `3px solid ${active ? COLORS.accent : COLORS.paper}`,
            }}
          >
            <i
              style={{
                width: 20,
                height: 20,
                borderRadius: 6,
                background: fill,
              }}
            />
            <div style={{ flex: 1, minWidth: 0 }}>
              <b style={{ fontSize: 26 }}>{s.label}</b>
              <div
                style={{
                  marginTop: 10,
                  height: 6,
                  borderRadius: 8,
                  background: alpha(COLORS.ink, 0.07),
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    width: `${s.percent * Math.min(1, pop)}%`,
                    height: '100%',
                    background: fill,
                    borderRadius: 8,
                  }}
                />
              </div>
            </div>
            <b
              style={{
                fontSize: 36,
                color: active ? COLORS.paper : COLORS.ink,
                background: active ? COLORS.accent : COLORS.canvas,
                padding: '3px 16px',
                borderRadius: 16,
              }}
            >
              {s.percent}
              <span style={{ fontSize: 22 }}>%</span>
            </b>
          </TactileCard>
        );
      })}
    </Stage>
  );
};
