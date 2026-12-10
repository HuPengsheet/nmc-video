import { useCurrentFrame, useVideoConfig } from 'remotion';
import { alpha } from '../engine/color';
import { enter, SCENE_PREROLL } from '../engine/springs';
import { Kicker, Panel } from '../styles/tactile-canvas/primitives';
import { COLORS, FONT_STACK, MONO_FONT_STACK } from '../styles/tactile-canvas/tokens';
import type { GithubProjectIntroProps } from '../schema';

type CapabilitiesProps = Pick<GithubProjectIntroProps, 'capabilities'>;

const CARD_TILTS = [-1.6, 1.2, -0.9] as const;

/** 03 核心能力：固定三张卡，依次落位。 */
export const CapabilitiesScene = ({ capabilities }: CapabilitiesProps) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame + SCENE_PREROLL;
  const headIn = enter(t, 4, fps);

  return (
    <div style={{ position: 'absolute', inset: 0, padding: '112px 120px' }}>
      <Kicker>核心能力</Kicker>

      <h2
        style={{
          margin: '34px 0 0',
          fontFamily: FONT_STACK,
          fontSize: 58,
          fontWeight: 800,
          letterSpacing: '-0.04em',
          color: COLORS.ink,
          opacity: headIn,
          translate: `0 ${(1 - headIn) * 24}px`,
        }}
      >
        三件事，它做得最好
      </h2>

      <div style={{ display: 'flex', gap: 36, marginTop: 74 }}>
        {capabilities.map((item, i) => {
          const appear = enter(t, 16 + i * 20, fps);
          return (
            <div
              key={item.title}
              style={{
                opacity: appear,
                translate: `0 ${(1 - appear) * 56}px`,
                scale: String(0.94 + appear * 0.06),
                rotate: `${CARD_TILTS[i] * (1 - appear)}deg`,
              }}
            >
              <Panel
                style={{
                  width: 500,
                  height: 402,
                  padding: '38px 40px',
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'baseline',
                    justifyContent: 'space-between',
                  }}
                >
                  <span
                    style={{
                      fontFamily: MONO_FONT_STACK,
                      fontSize: 24,
                      fontWeight: 700,
                      letterSpacing: '0.08em',
                      color: COLORS.accent,
                    }}
                  >
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span
                    style={{
                      width: 18,
                      height: 18,
                      borderRadius: 6,
                      backgroundColor: alpha(COLORS.ink, 0.14),
                      display: 'inline-block',
                    }}
                  />
                </div>

                <div
                  style={{
                    marginTop: 62,
                    fontFamily: FONT_STACK,
                    fontSize: 54,
                    fontWeight: 800,
                    letterSpacing: '-0.04em',
                    lineHeight: 1.1,
                    color: COLORS.ink,
                  }}
                >
                  {item.title}
                </div>

                <div
                  style={{
                    marginTop: 20,
                    fontFamily: FONT_STACK,
                    fontSize: 27,
                    fontWeight: 500,
                    lineHeight: 1.5,
                    color: alpha(COLORS.ink, 0.6),
                  }}
                >
                  {item.desc}
                </div>

                <div
                  style={{
                    marginTop: 'auto',
                    width: 64 * appear,
                    height: 9,
                    borderRadius: 999,
                    backgroundColor: COLORS.accent,
                  }}
                />
              </Panel>
            </div>
          );
        })}
      </div>
    </div>
  );
};
