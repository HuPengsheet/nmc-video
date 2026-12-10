import { useCurrentFrame, useVideoConfig } from 'remotion';
import { alpha } from '../engine/color';
import { enter, SCENE_PREROLL, SPRING_GENTLE } from '../engine/springs';
import { ArrowIcon, CheckIcon } from '../styles/tactile-canvas/icons';
import { Kicker, Panel } from '../styles/tactile-canvas/primitives';
import { COLORS, FONT_STACK, MONO_FONT_STACK, RADII } from '../styles/tactile-canvas/tokens';
import type { GithubProjectIntroProps } from '../schema';

type PositioningProps = Pick<GithubProjectIntroProps, 'positioning'>;

const Row = ({
  text,
  kind,
  appear,
}: {
  text: string;
  kind: 'before' | 'after';
  appear: number;
}) => (
  <div
    style={{
      display: 'flex',
      alignItems: 'center',
      gap: 20,
      opacity: appear,
      translate: `${(1 - appear) * 18}px 0`,
    }}
  >
    <span
      style={{
        width: 40,
        height: 40,
        borderRadius: 12,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor:
          kind === 'before' ? alpha(COLORS.paper, 0.14) : alpha(COLORS.accent, 0.12),
        color: kind === 'before' ? alpha(COLORS.paper, 0.7) : COLORS.accent,
        flexShrink: 0,
      }}
    >
      {kind === 'before' ? (
        <span style={{ fontSize: 26, fontWeight: 700, lineHeight: 1 }}>–</span>
      ) : (
        <CheckIcon size={22} color={COLORS.accent} />
      )}
    </span>
    <span
      style={{
        fontFamily: FONT_STACK,
        fontSize: 30,
        fontWeight: 600,
        lineHeight: 1.4,
        letterSpacing: '-0.02em',
        color: kind === 'before' ? alpha(COLORS.paper, 0.9) : COLORS.ink,
      }}
    >
      {text}
    </span>
  </div>
);

const CardLabel = ({ text, tone }: { text: string; tone: 'ink' | 'paper' }) => (
  <div
    style={{
      fontFamily: MONO_FONT_STACK,
      fontSize: 22,
      fontWeight: 700,
      letterSpacing: '0.18em',
      textTransform: 'uppercase',
      color: tone === 'ink' ? alpha(COLORS.paper, 0.45) : alpha(COLORS.ink, 0.45),
    }}
  >
    {text}
  </div>
);

/** 02 定位：旧做法 vs 用它之后。 */
export const PositioningScene = ({ positioning }: PositioningProps) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame + SCENE_PREROLL;

  const headIn = enter(t, 4, fps);
  const leftIn = enter(t, 12, fps, SPRING_GENTLE);
  const rightIn = enter(t, 22, fps, SPRING_GENTLE);
  const arrowIn = enter(t, 30, fps);

  return (
    <div style={{ position: 'absolute', inset: 0, padding: '112px 120px' }}>
      <Kicker>为什么用它</Kicker>

      <h2
        style={{
          margin: '34px 0 0',
          fontFamily: FONT_STACK,
          fontSize: 58,
          fontWeight: 800,
          letterSpacing: '-0.04em',
          lineHeight: 1.2,
          color: COLORS.ink,
          maxWidth: 1500,
          whiteSpace: 'pre-line',
          opacity: headIn,
          translate: `0 ${(1 - headIn) * 24}px`,
        }}
      >
        {positioning.headline}
      </h2>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 44,
          marginTop: 76,
        }}
      >
        <div style={{ opacity: leftIn, translate: `0 ${(1 - leftIn) * 40}px` }}>
          <Panel
            variant="ink"
            style={{
              width: 640,
              height: 330,
              padding: '36px 44px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              gap: 30,
            }}
          >
            <CardLabel text="现在的做法" tone="ink" />
            {positioning.before.map((text, i) => (
              <Row key={text} text={text} kind="before" appear={enter(t, 20 + i * 9, fps)} />
            ))}
          </Panel>
        </div>

        <div
          style={{
            width: 96,
            height: 96,
            borderRadius: 999,
            backgroundColor: COLORS.accent,
            color: COLORS.paper,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: `0 16px 34px ${alpha(COLORS.accent, 0.32)}`,
            scale: String(arrowIn),
            rotate: `${(1 - arrowIn) * -12}deg`,
            flexShrink: 0,
          }}
        >
          <ArrowIcon size={44} color={COLORS.paper} />
        </div>

        <div style={{ opacity: rightIn, translate: `0 ${(1 - rightIn) * 40}px` }}>
          <Panel
            style={{
              width: 640,
              height: 330,
              padding: '36px 44px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              gap: 30,
            }}
          >
            <CardLabel text="用它之后" tone="paper" />
            {positioning.after.map((text, i) => (
              <Row key={text} text={text} kind="after" appear={enter(t, 34 + i * 9, fps)} />
            ))}
          </Panel>
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          right: 120,
          top: 120,
          padding: '10px 18px',
          borderRadius: RADII.tile * 0.5,
          border: `2px solid ${alpha(COLORS.ink, 0.14)}`,
          fontFamily: MONO_FONT_STACK,
          fontSize: 20,
          fontWeight: 600,
          letterSpacing: '0.12em',
          color: alpha(COLORS.ink, 0.45),
          opacity: rightIn,
        }}
      >
        同一件事 · 两种做法
      </div>
    </div>
  );
};
