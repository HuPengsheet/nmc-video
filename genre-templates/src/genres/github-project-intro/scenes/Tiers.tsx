import { useCurrentFrame, useVideoConfig } from 'remotion';
import { alpha } from '../engine/color';
import { enter, SCENE_PREROLL } from '../engine/springs';
import { TierStack } from '../components/TierStack';
import { Kicker } from '../styles/tactile-canvas/primitives';
import { COLORS, FONT_STACK, MONO_FONT_STACK } from '../styles/tactile-canvas/tokens';
import type { GithubProjectIntroProps } from '../schema';

type TiersProps = Pick<GithubProjectIntroProps, 'capabilities'>;

const SAFE_X = 96;

/** 03 能力一：三层塔 + 向上预取，强调「整机当显存」。 */
export const TiersScene = ({ capabilities }: TiersProps) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame + SCENE_PREROLL;
  const cap = capabilities[0];

  const headIn = enter(t, 2, fps);
  const captionIn = enter(t, 84, fps);

  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <div style={{ position: 'absolute', left: SAFE_X, top: 210 }}>
        <Kicker>01 · 整机</Kicker>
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

      <TierStack lines={cap.lines as [string, string, string]} frame={t} mode="flow" y={600} />

      <div
        style={{
          position: 'absolute',
          left: SAFE_X,
          top: 1310,
          width: 800,
          display: 'flex',
          alignItems: 'center',
          gap: 18,
          opacity: captionIn,
          translate: `0 ${(1 - captionIn) * 16}px`,
        }}
      >
        <span
          style={{
            fontFamily: MONO_FONT_STACK,
            fontSize: 18,
            fontWeight: 700,
            letterSpacing: '0.14em',
            color: COLORS.accent,
            whiteSpace: 'nowrap',
          }}
        >
          预取
        </span>
        <span
          style={{
            fontFamily: FONT_STACK,
            fontSize: 26,
            fontWeight: 500,
            lineHeight: 1.5,
            color: alpha(COLORS.ink, 0.52),
          }}
        >
          每次只取一小部分专家，缺的从下层提前搬上来。
        </span>
      </div>
    </div>
  );
};
