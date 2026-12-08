import { useCurrentFrame, useVideoConfig } from 'remotion';
import { Stage } from '../../lib/Stage';
import { sampleCamera, travelRoll } from '../../lib/camera';
import {
  AppTile,
  StickerTag,
  popSpring,
  SPRING_GENTLE,
  SPRING_SNAP,
} from '../../lib/tactile';
import { COLORS, FONT_STACK, alpha } from '../../theme';
import { Chassis } from './components/Chassis';
import { stations } from './layout';
import type { ProductShowcaseProps } from './schema';
import { buildTimeline } from './timeline';

export const ProductShowcase = (props: ProductShowcaseProps) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { shots, travels, cues, duration } = buildTimeline(props);
  const intro = popSpring(frame + 1, 0, fps, SPRING_GENTLE);
  const outro = popSpring(frame, duration - 75, fps, SPRING_GENTLE);
  const titleOpacity = Math.max(
    outro,
    intro * (1 - popSpring(frame, 40, fps, SPRING_GENTLE)),
  );
  return (
    <Stage
      camera={sampleCamera(frame, shots)}
      roll={travelRoll(frame, travels, 0.8)}
      grid={55}
      gridAlpha={0.13}
    >
      <div
        style={{
          position: 'absolute',
          left: -825,
          top: -488,
          display: 'flex',
          alignItems: 'center',
          gap: 18,
          fontFamily: FONT_STACK,
          color: COLORS.ink,
          opacity: titleOpacity,
          whiteSpace: 'nowrap',
        }}
      >
        <AppTile size={64} rotateDeg={-6}>
          <svg width="33" height="33" viewBox="0 0 32 32" fill={COLORS.paper}>
            <path d="m2 20 12-16h8L10 20zm10 7L25 9h6L18 27z" />
          </svg>
        </AppTile>
        <div>
          <span
            style={{
              background: COLORS.ink,
              color: COLORS.paper,
              borderRadius: 16,
              padding: '3px 12px',
              fontSize: 14,
            }}
          >
            产品演示
          </span>
          <div style={{ fontSize: 48, fontWeight: 800, lineHeight: 1.25 }}>
            {props.productName}
          </div>
        </div>
      </div>
      <div
        style={{
          position: 'absolute',
          left: -580,
          top: -350,
          width: 1160,
          height: 700,
          scale: 0.88 + intro * 0.12,
          opacity: intro,
          translate: `0 ${(1 - intro) * 100}px`,
          rotate: `${-1.8 - (1 - intro) * 5}deg`,
        }}
      >
        <Chassis productName={props.productName} />
        {props.features.map(({ zone, title }, i) => {
          const { x, y, w, h, side } = stations[zone];
          const { start, leave } = cues[i];
          const snap = popSpring(frame, start + 11, fps, SPRING_SNAP);
          const release = popSpring(frame, leave, fps, SPRING_GENTLE);
          const highlight = Math.max(0, snap * (1 - release));
          const tag = Math.max(
            popSpring(frame, start + 19, fps) * (1 - release),
            popSpring(frame, duration - 65 + i * 4, fps),
          );
          return (
            <div key={zone}>
              <div
                style={{
                  position: 'absolute',
                  left: x - 5,
                  top: y - 5,
                  width: w + 10,
                  height: h + 10,
                  boxSizing: 'border-box',
                  borderRadius: 22,
                  border: `5px solid ${COLORS.accent}`,
                  boxShadow: `0 0 16px ${alpha(COLORS.accent, 0.3)}`,
                  opacity: highlight,
                  scale: 1 + (1 - snap) * 0.11,
                }}
              />
              <StickerTag
                variant={i % 2 === 0 ? 'accent' : 'paper'}
                rotateDeg={side * 5}
                scaleValue={tag}
                opacity={tag}
                fontSize={28}
                style={{
                  position: 'absolute',
                  ...(side < 0
                    ? { right: 1160 - x + 15 }
                    : { left: x + w + 15 }),
                  top: y + (zone.startsWith('top') ? 38 : h - 85),
                }}
              >
                {String(i + 1).padStart(2, '0')} &nbsp;{title}
              </StickerTag>
            </div>
          );
        })}
      </div>
    </Stage>
  );
};
