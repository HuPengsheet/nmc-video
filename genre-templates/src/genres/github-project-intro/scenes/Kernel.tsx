import { interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { alpha } from '../engine/color';
import { enter, SCENE_PREROLL } from '../engine/springs';
import { Kicker, Panel } from '../styles/tactile-canvas/primitives';
import { COLORS, FONT_STACK, MONO_FONT_STACK, SHADOWS } from '../styles/tactile-canvas/tokens';
import type { GithubProjectIntroProps } from '../schema';

type KernelProps = Pick<GithubProjectIntroProps, 'capabilities'>;

const SAFE_X = 96;
const CHIP = 460;
const CHIP_X = (1080 - CHIP) / 2;
const CHIP_Y = 580;

const Chip = ({ frame }: { frame: number }) => {
  const scan = interpolate(frame, [24, 86], [0, CHIP - 24], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const scanOpacity = interpolate(frame, [24, 30, 80, 88], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div style={{ position: 'absolute', left: CHIP_X, top: CHIP_Y, width: CHIP, height: CHIP }}>
      {/* 引脚 */}
      {Array.from({ length: 6 }).map((_, i) => {
        const offset = 54 + i * 56;
        return (
          <span key={`p${i}`}>
            <span
              style={{
                position: 'absolute',
                left: offset,
                top: -14,
                width: 30,
                height: 14,
                borderRadius: 4,
                backgroundColor: COLORS.ink,
              }}
            />
            <span
              style={{
                position: 'absolute',
                left: offset,
                bottom: -14,
                width: 30,
                height: 14,
                borderRadius: 4,
                backgroundColor: COLORS.ink,
              }}
            />
            <span
              style={{
                position: 'absolute',
                top: offset,
                left: -14,
                width: 14,
                height: 30,
                borderRadius: 4,
                backgroundColor: COLORS.ink,
              }}
            />
            <span
              style={{
                position: 'absolute',
                top: offset,
                right: -14,
                width: 14,
                height: 30,
                borderRadius: 4,
                backgroundColor: COLORS.ink,
              }}
            />
          </span>
        );
      })}

      <div
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: 48,
          backgroundColor: COLORS.ink,
          border: `8px solid ${COLORS.paper}`,
          boxShadow: SHADOWS.tile,
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            position: 'absolute',
            left: 60,
            top: 60,
            width: 300,
            height: 300,
            display: 'grid',
            gridTemplateColumns: 'repeat(8, 1fr)',
            gap: 8,
          }}
        >
          {Array.from({ length: 64 }).map((_, i) => (
            <span
              key={i}
              style={{
                borderRadius: 3,
                backgroundColor: alpha(COLORS.paper, 0.1),
              }}
            />
          ))}
        </div>

        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 12 + scan,
            height: 4,
            backgroundColor: COLORS.accent,
            boxShadow: `0 0 18px ${COLORS.accent}`,
            opacity: scanOpacity,
          }}
        />
      </div>
    </div>
  );
};

/** 04 能力二：芯片 + 逐条编译，强调「按你的硬件调好」。 */
export const KernelScene = ({ capabilities }: KernelProps) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame + SCENE_PREROLL;
  const cap = capabilities[1];

  const headIn = enter(t, 2, fps);
  const chipIn = enter(t, 8, fps);
  const labelIn = enter(t, 30, fps);

  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <div style={{ position: 'absolute', left: SAFE_X, top: 210 }}>
        <Kicker>02 · 编译</Kicker>
      </div>

      <h2
        style={{
          position: 'absolute',
          left: SAFE_X,
          top: 300,
          margin: 0,
          fontFamily: FONT_STACK,
          fontSize: 92,
          fontWeight: 800,
          letterSpacing: '-0.05em',
          lineHeight: 1.1,
          color: COLORS.ink,
          opacity: headIn,
          translate: `0 ${(1 - headIn) * 30}px`,
        }}
      >
        {cap.title}
      </h2>

      <p
        style={{
          position: 'absolute',
          left: SAFE_X,
          top: 430,
          margin: 0,
          fontFamily: FONT_STACK,
          fontSize: 32,
          fontWeight: 500,
          color: alpha(COLORS.ink, 0.58),
          opacity: headIn,
        }}
      >
        {cap.desc}
      </p>

      <div
        style={{
          position: 'absolute',
          inset: 0,
          opacity: chipIn,
          scale: String(0.86 + chipIn * 0.14),
          rotate: `${(1 - chipIn) * -3}deg`,
        }}
      >
        <Chip frame={t} />
      </div>

      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: CHIP_Y + CHIP + 30,
          textAlign: 'center',
          opacity: labelIn,
        }}
      >
        <div
          style={{
            fontFamily: MONO_FONT_STACK,
            fontSize: 17,
            fontWeight: 600,
            letterSpacing: '0.2em',
            color: alpha(COLORS.ink, 0.4),
          }}
        >
          AUTO-DETECTED
        </div>
      </div>

      <div style={{ position: 'absolute', left: SAFE_X, top: 1120, width: 888 }}>
        {cap.lines.map((line, i) => {
          const appear = enter(t, 44 + i * 12, fps);
          return (
            <Panel
              key={line}
              style={{
                height: 92,
                marginBottom: 16,
                padding: '0 30px',
                display: 'flex',
                alignItems: 'center',
                gap: 24,
                opacity: appear,
                translate: `0 ${(1 - appear) * 26}px`,
              }}
            >
              <span
                style={{
                  fontFamily: MONO_FONT_STACK,
                  fontSize: 18,
                  fontWeight: 700,
                  letterSpacing: '0.1em',
                  color: COLORS.accent,
                }}
              >
                {String(i + 1).padStart(2, '0')}
              </span>
              <span
                style={{
                  fontFamily: FONT_STACK,
                  fontSize: 32,
                  fontWeight: 700,
                  letterSpacing: '-0.02em',
                  color: COLORS.ink,
                }}
              >
                {line}
              </span>
              <span
                style={{
                  marginLeft: 'auto',
                  fontFamily: MONO_FONT_STACK,
                  fontSize: 24,
                  fontWeight: 700,
                  color: COLORS.accent,
                  opacity: appear > 0.8 ? 1 : 0,
                }}
              >
                ✓
              </span>
            </Panel>
          );
        })}
      </div>
    </div>
  );
};
