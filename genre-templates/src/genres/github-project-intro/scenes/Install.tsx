import { useCurrentFrame, useVideoConfig } from 'remotion';
import { Terminal } from '../components/Terminal';
import { alpha } from '../engine/color';
import { enter, SCENE_PREROLL } from '../engine/springs';
import { Kicker } from '../styles/tactile-canvas/primitives';
import { COLORS, FONT_STACK, MONO_FONT_STACK } from '../styles/tactile-canvas/tokens';
import type { GithubProjectIntroProps } from '../schema';

type InstallProps = Pick<GithubProjectIntroProps, 'install'>;

/** 05 上手：三条命令 + 右侧注解，逐条对齐敲出。 */
export const InstallScene = ({ install }: InstallProps) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame + SCENE_PREROLL;
  const headIn = enter(t, 4, fps);
  const terminalIn = enter(t, 10, fps);

  return (
    <div style={{ position: 'absolute', inset: 0, padding: '112px 120px' }}>
      <Kicker>上手</Kicker>

      <h2
        style={{
          margin: '34px 0 0',
          fontFamily: FONT_STACK,
          fontSize: 58,
          fontWeight: 800,
          letterSpacing: '-0.04em',
          color: COLORS.ink,
          whiteSpace: 'pre-line',
          opacity: headIn,
          translate: `0 ${(1 - headIn) * 24}px`,
        }}
      >
        {install.headline}
      </h2>

      <div
        style={{
          display: 'flex',
          alignItems: 'flex-start',
          gap: 64,
          marginTop: 72,
        }}
      >
        <div style={{ opacity: terminalIn, translate: `0 ${(1 - terminalIn) * 40}px` }}>
          <Terminal steps={install.steps} frame={t} />
        </div>

        <div
          style={{
            width: 440,
            paddingTop: 26,
            display: 'flex',
            flexDirection: 'column',
            gap: 40,
          }}
        >
          <div
            style={{
              fontFamily: MONO_FONT_STACK,
              fontSize: 20,
              fontWeight: 700,
              letterSpacing: '0.18em',
              textTransform: 'uppercase',
              color: alpha(COLORS.ink, 0.42),
            }}
          >
            按顺序敲
          </div>

          {install.steps.map((step, i) => {
            const appear = enter(t, 44 + i * 96, fps);
            return (
              <div
                key={step.command}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 20,
                  opacity: appear,
                  translate: `${(1 - appear) * 24}px 0`,
                }}
              >
                <span
                  style={{
                    width: 54,
                    height: 54,
                    borderRadius: 18,
                    backgroundColor: i === 0 ? COLORS.accent : COLORS.ink,
                    color: COLORS.paper,
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontFamily: MONO_FONT_STACK,
                    fontSize: 24,
                    fontWeight: 700,
                    flexShrink: 0,
                  }}
                >
                  {i + 1}
                </span>
                <span
                  style={{
                    fontFamily: FONT_STACK,
                    fontSize: 30,
                    fontWeight: 600,
                    letterSpacing: '-0.02em',
                    color: alpha(COLORS.ink, 0.78),
                  }}
                >
                  {step.note}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
