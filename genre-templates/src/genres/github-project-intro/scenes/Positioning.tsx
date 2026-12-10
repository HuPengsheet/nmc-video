import { useCurrentFrame, useVideoConfig } from 'remotion';
import { alpha } from '../engine/color';
import { enter, SCENE_PREROLL } from '../engine/springs';
import { TierStack } from '../components/TierStack';
import { Kicker } from '../styles/tactile-canvas/primitives';
import { COLORS, FONT_STACK, MONO_FONT_STACK } from '../styles/tactile-canvas/tokens';
import type { GithubProjectIntroProps } from '../schema';

type PositioningProps = Pick<GithubProjectIntroProps, 'positioning' | 'capabilities'>;

const SAFE_X = 96;

/** 02 定位：把「压小 vs 摊开」的判断句立住，三层塔从下往上搭起。 */
export const PositioningScene = ({ positioning, capabilities }: PositioningProps) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame + SCENE_PREROLL;

  const headIn = enter(t, 2, fps);
  const captionIn = enter(t, 76, fps);

  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <div style={{ position: 'absolute', left: SAFE_X, top: 210 }}>
        <Kicker>它怎么做</Kicker>
      </div>

      <h2
        style={{
          position: 'absolute',
          left: SAFE_X,
          top: 300,
          margin: 0,
          width: 900,
          fontFamily: FONT_STACK,
          fontSize: 82,
          fontWeight: 800,
          lineHeight: 1.18,
          letterSpacing: '-0.05em',
          color: COLORS.ink,
          whiteSpace: 'pre-line',
          opacity: headIn,
          translate: `0 ${(1 - headIn) * 28}px`,
        }}
      >
        {positioning.headline}
      </h2>

      <TierStack lines={capabilities[0].lines as [string, string, string]} frame={t} y={660} />

      <div
        style={{
          position: 'absolute',
          left: SAFE_X,
          top: 1372,
          width: 780,
          fontFamily: FONT_STACK,
          fontSize: 28,
          fontWeight: 500,
          lineHeight: 1.5,
          color: alpha(COLORS.ink, 0.52),
          opacity: captionIn,
          translate: `0 ${(1 - captionIn) * 16}px`,
        }}
      >
        模型被拆成几百个专家，按热度分层存放。
      </div>

      <div
        style={{
          position: 'absolute',
          left: SAFE_X,
          bottom: 380,
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
          opacity: captionIn,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <span
            style={{
              fontFamily: MONO_FONT_STACK,
              fontSize: 17,
              fontWeight: 700,
              letterSpacing: '0.14em',
              color: alpha(COLORS.ink, 0.34),
              width: 46,
            }}
          >
            以前
          </span>
          <span
            style={{
              fontFamily: FONT_STACK,
              fontSize: 24,
              fontWeight: 500,
              color: alpha(COLORS.ink, 0.45),
            }}
          >
            {positioning.before[0]}
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <span
            style={{
              fontFamily: MONO_FONT_STACK,
              fontSize: 17,
              fontWeight: 700,
              letterSpacing: '0.14em',
              color: COLORS.accent,
              width: 46,
            }}
          >
            现在
          </span>
          <span
            style={{
              fontFamily: FONT_STACK,
              fontSize: 24,
              fontWeight: 600,
              color: COLORS.ink,
            }}
          >
            {positioning.after[0]}
          </span>
        </div>
      </div>
    </div>
  );
};
