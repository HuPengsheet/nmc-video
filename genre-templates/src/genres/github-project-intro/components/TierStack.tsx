import { useVideoConfig } from 'remotion';
import { alpha } from '../engine/color';
import { enter } from '../engine/springs';
import { COLORS, FONT_STACK, MONO_FONT_STACK, SHADOWS } from '../styles/tactile-canvas/tokens';

export type TierMode = 'build' | 'flow';

type TierStackProps = {
  lines: readonly [string, string, string];
  frame: number;
  mode?: TierMode;
  /** 整组上移量，方便不同分镜复用 */
  y?: number;
};

const TIER_H = 210;
const GAP = 24;
const W = 920;
const TIER_LABELS = ['显存 VRAM', '内存 RAM', 'SSD'] as const;

const ExpertTiles = ({ tone, active }: { tone: 'ink' | 'paper'; active: number }) =>
  Array.from({ length: 4 }).map((_, i) => (
    <span
      key={i}
      style={{
        width: 62,
        height: 62,
        borderRadius: 14,
        backgroundColor:
          i === active
            ? COLORS.accent
            : tone === 'ink'
              ? alpha(COLORS.paper, 0.92)
              : alpha(COLORS.ink, 0.14),
        border: tone === 'ink' ? `3px solid ${alpha(COLORS.ink, 0.2)}` : 'none',
        boxSizing: 'border-box',
      }}
    />
  ));

/** 三层塔：显存 / 内存 / SSD。build = 自下而上搭起来，flow = 带向上预取高亮。 */
export const TierStack = ({ lines, frame, mode = 'build', y = 0 }: TierStackProps) => {
  const { fps } = useVideoConfig();

  const maxTravel = (TIER_H + GAP) * 2;
  const flowActive = mode === 'flow' && frame >= 34;
  const flowPhase = flowActive ? ((frame - 34) % 64) / 64 : 0;
  const flowY = (1 - flowPhase) * maxTravel;

  return (
    <div style={{ position: 'absolute', left: 80, top: y, width: W, height: TIER_H * 3 + GAP * 2 }}>
      {lines.map((line, i) => {
        const appear = enter(frame + 12, 2 + i * 8, fps);
        return (
          <div
            key={line}
            style={{
              position: 'absolute',
              top: i * (TIER_H + GAP),
              left: 0,
              width: W,
              height: TIER_H,
              borderRadius: 26,
              backgroundColor: i === 0 ? COLORS.ink : COLORS.paper,
              color: i === 0 ? COLORS.paper : COLORS.ink,
              border: i === 0 ? `5px solid ${COLORS.paper}` : `1px solid ${alpha(COLORS.ink, 0.08)}`,
              boxShadow: i === 0 ? SHADOWS.tile : SHADOWS.card,
              padding: '30px 34px',
              boxSizing: 'border-box',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              opacity: appear,
              translate: `0 ${(1 - appear) * 48}px`,
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div
                style={{
                  fontFamily: MONO_FONT_STACK,
                  fontSize: 19,
                  fontWeight: 600,
                  letterSpacing: '0.14em',
                  color: i === 0 ? alpha(COLORS.paper, 0.5) : alpha(COLORS.ink, 0.45),
                }}
              >
                {TIER_LABELS[i]}
              </div>
              <div
                style={{
                  fontFamily: FONT_STACK,
                  fontSize: 42,
                  fontWeight: 800,
                  letterSpacing: '-0.03em',
                  lineHeight: 1.1,
                  color: i === 0 ? COLORS.paper : COLORS.ink,
                }}
              >
                {line}
              </div>
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <ExpertTiles tone={i === 0 ? 'ink' : 'paper'} active={i === 2 ? 3 : 0} />
            </div>
          </div>
        );
      })}

      {mode === 'flow' && (
        <>
          <div
            style={{
              position: 'absolute',
              left: -20,
              top: 60,
              width: 2,
              height: maxTravel + TIER_H - 120,
              backgroundColor: alpha(COLORS.ink, 0.12),
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: -31,
              top: TIER_H + GAP * 2 + 46 + flowY,
              width: 26,
              height: 26,
              borderRadius: 9,
              backgroundColor: COLORS.accent,
              border: `4px solid ${COLORS.paper}`,
              boxShadow: `0 8px 20px ${alpha(COLORS.accent, 0.4)}`,
              opacity: flowActive ? 1 : 0,
            }}
          />
        </>
      )}
    </div>
  );
};
