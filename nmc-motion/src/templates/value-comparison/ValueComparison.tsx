import { useCurrentFrame, useVideoConfig } from 'remotion';
import { sampleCamera, travelRoll } from '../../lib/camera';
import { Stage } from '../../lib/Stage';
import { AppTile, StickerTag, TactileCard, popSpring } from '../../lib/tactile';
import { COLORS, FONT_STACK, alpha } from '../../theme';
import type { ValueComparisonProps } from './schema';
import { buildTimeline } from './timeline';

export const ValueComparison = (props: ValueComparisonProps) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { data, shots, cues, travels } = buildTimeline(props);
  const enter = popSpring(frame, 0, fps);
  const lead = data.find((item) => item.peak)!;
  const count = Math.min(
    1,
    popSpring(frame, 10, fps, { stiffness: 48, damping: 13, mass: 2 }),
  );
  return (
    <Stage
      camera={sampleCamera(frame, shots)}
      roll={travelRoll(frame, travels, 0.38)}
      grid={38}
      gridAlpha={0.09}
    >
      <div
        style={{
          position: 'absolute',
          left: 180,
          top: 310,
          width: 435,
          fontFamily: FONT_STACK,
          color: COLORS.ink,
          opacity: enter,
          translate: `0 ${24 * (1 - enter)}px`,
        }}
      >
        <TactileCard
          style={{
            display: 'inline-flex',
            alignItems: 'baseline',
            padding: '6px 26px',
            color: COLORS.accent,
            fontSize: 94,
            fontWeight: 850,
            letterSpacing: '-0.07em',
            lineHeight: 1.3,
          }}
        >
          {count >= 0.999 ? lead.value : Math.round(lead.value * count)}
          <span style={{ fontSize: 46, marginLeft: 7 }}>{props.unit}</span>
        </TactileCard>
        <h1
          style={{
            whiteSpace: 'pre-line',
            fontSize: 54,
            lineHeight: 1.18,
            margin: '32px 0 24px',
            letterSpacing: '-0.04em',
          }}
        >
          {props.headline}
        </h1>
        <AppTile size={74} rotateDeg={-4} scaleValue={popSpring(frame, 9, fps)}>
          <svg width="39" height="40" viewBox="0 0 39 40" fill={COLORS.paper}>
            {[10, 19, 32].map((height, i) => (
              <rect
                key={i}
                x={2 + i * 12}
                y={35 - height}
                width={8}
                height={height}
                rx={2}
              />
            ))}
          </svg>
        </AppTile>
      </div>
      <TactileCard
        rotateDeg={1 + 3 * (1 - enter)}
        scaleValue={0.94 + 0.06 * enter}
        opacity={enter}
        style={{
          position: 'absolute',
          left: 665,
          top: 206,
          width: 1040,
          height: 660,
          padding: 48,
          translate: `0 ${55 * (1 - enter)}px`,
        }}
      >
        <header
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontWeight: 750,
            fontSize: 24,
          }}
        >
          {props.headline.split('\n')[0]}
          <span style={{ display: 'flex', gap: 8 }}>
            {[0.18, 0.3, 0.48].map((a) => (
              <i
                key={a}
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: '50%',
                  background: alpha(COLORS.ink, a),
                }}
              />
            ))}
          </span>
        </header>
        <div
          style={{
            position: 'absolute',
            inset: 'auto 48px 42px',
            display: 'flex',
          }}
        >
          {data.map((item, i) => {
            const rise = popSpring(frame, cues[i].arrive, fps);
            const tag = popSpring(frame, cues[i].arrive + 4, fps);
            return (
              <div
                key={i}
                style={{
                  flex: 1,
                  minWidth: 0,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'end',
                  alignItems: 'center',
                }}
              >
                <div style={{ marginBottom: 15, opacity: rise }}>
                  {item.peak ? (
                    <StickerTag scaleValue={tag} rotateDeg={-5} fontSize={36}>
                      {item.value}
                      {props.unit}
                    </StickerTag>
                  ) : (
                    <b style={{ fontSize: 36 }}>
                      {item.value}
                      {props.unit}
                    </b>
                  )}
                </div>
                <div
                  style={{
                    width: '63%',
                    height: item.height * rise,
                    borderRadius: '18px 18px 6px 6px',
                    background: item.peak
                      ? COLORS.accent
                      : alpha(COLORS.ink, 0.7 + (i / data.length) * 0.3),
                  }}
                />
                <b style={{ fontSize: 25, marginTop: 18, textAlign: 'center' }}>
                  {item.label}
                </b>
              </div>
            );
          })}
        </div>
      </TactileCard>
    </Stage>
  );
};
