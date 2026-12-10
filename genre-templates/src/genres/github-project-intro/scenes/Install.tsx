import { useCurrentFrame, useVideoConfig } from 'remotion';
import { alpha } from '../engine/color';
import { enter, SCENE_PREROLL } from '../engine/springs';
import { Terminal } from '../components/Terminal';
import { Kicker } from '../styles/tactile-canvas/primitives';
import { COLORS, FONT_STACK, MONO_FONT_STACK } from '../styles/tactile-canvas/tokens';
import type { GithubProjectIntroProps } from '../schema';

type InstallProps = Pick<GithubProjectIntroProps, 'install'>;

const SAFE_X = 96;

/** 07 上手：一行命令 + 三步注解。 */
export const InstallScene = ({ install }: InstallProps) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame + SCENE_PREROLL;

  const headIn = enter(t, 2, fps);
  const terminalIn = enter(t, 8, fps);
  const noteIn = enter(t, 120, fps);

  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <div style={{ position: 'absolute', left: SAFE_X, top: 210 }}>
        <Kicker>上手</Kicker>
      </div>

      <h2
        style={{
          position: 'absolute',
          left: SAFE_X,
          top: 300,
          margin: 0,
          fontFamily: FONT_STACK,
          fontSize: 86,
          fontWeight: 800,
          letterSpacing: '-0.05em',
          lineHeight: 1.1,
          color: COLORS.ink,
          opacity: headIn,
          translate: `0 ${(1 - headIn) * 30}px`,
        }}
      >
        {install.headline}
      </h2>

      <div
        style={{
          position: 'absolute',
          left: SAFE_X,
          top: 470,
          opacity: terminalIn,
          translate: `0 ${(1 - terminalIn) * 36}px`,
        }}
      >
        <Terminal command={install.command} frame={t} />
      </div>

      <div style={{ position: 'absolute', left: SAFE_X, top: 900, width: 888 }}>
        {install.steps.map((step, i) => {
          const appear = enter(t, 96 + i * 10, fps);
          return (
            <div
              key={step}
              style={{
                height: 96,
                marginBottom: 14,
                display: 'flex',
                alignItems: 'center',
                gap: 22,
                opacity: appear,
                translate: `${(1 - appear) * 22}px 0`,
              }}
            >
              <span
                style={{
                  width: 46,
                  height: 46,
                  borderRadius: 15,
                  backgroundColor: i === 0 ? COLORS.accent : COLORS.ink,
                  color: COLORS.paper,
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontFamily: MONO_FONT_STACK,
                  fontSize: 20,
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
                {step}
              </span>
            </div>
          );
        })}
      </div>

      <div
        style={{
          position: 'absolute',
          left: SAFE_X,
          bottom: 380,
          fontFamily: FONT_STACK,
          fontSize: 21,
          fontWeight: 500,
          color: alpha(COLORS.ink, 0.4),
          opacity: noteIn,
        }}
      >
        桌面版也可以直接从官网下载，模型文件留在本地。
      </div>
    </div>
  );
};
