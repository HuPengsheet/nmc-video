import { Easing, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { alpha } from '../engine/color';
import { enter, SCENE_PREROLL } from '../engine/springs';
import { formatCount } from '../styles/tactile-canvas/icons';
import { Kicker, Panel } from '../styles/tactile-canvas/primitives';
import { COLORS, FONT_STACK, MONO_FONT_STACK } from '../styles/tactile-canvas/tokens';
import type { GithubProjectIntroProps } from '../schema';

type StatsProps = Pick<GithubProjectIntroProps, 'stats'>;

const SAFE_X = 96;

/** 06 数据：全屏大数字 + 三行硬指标。 */
export const StatsScene = ({ stats }: StatsProps) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame + SCENE_PREROLL;

  const headIn = enter(t, 2, fps);
  const numberIn = enter(t, 8, fps);
  const noteIn = enter(t, 52, fps);

  const stars = interpolate(t, [4, 40], [0, stats.stars], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

  const rows = [
    { label: 'FORKS', value: formatCount(stats.forks) },
    { label: 'LICENSE', value: stats.license },
    { label: '本地运行', value: stats.local },
  ];

  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <div style={{ position: 'absolute', left: SAFE_X, top: 210 }}>
        <Kicker>仓库现状</Kicker>
      </div>

      <div
        style={{
          position: 'absolute',
          left: SAFE_X,
          top: 330,
          fontFamily: MONO_FONT_STACK,
          fontSize: 22,
          fontWeight: 700,
          letterSpacing: '0.24em',
          color: alpha(COLORS.ink, 0.42),
          opacity: headIn,
        }}
      >
        STARS
      </div>

      <div
        style={{
          position: 'absolute',
          left: SAFE_X - 6,
          top: 384,
          fontFamily: FONT_STACK,
          fontSize: 220,
          fontWeight: 800,
          letterSpacing: '-0.06em',
          lineHeight: 1,
          color: COLORS.accent,
          opacity: numberIn,
          scale: String(0.9 + numberIn * 0.1),
          transformOrigin: 'left center',
          whiteSpace: 'nowrap',
        }}
      >
        {formatCount(stars)}
      </div>

      <div
        style={{
          position: 'absolute',
          left: SAFE_X,
          top: 650,
          fontFamily: FONT_STACK,
          fontSize: 28,
          fontWeight: 500,
          color: alpha(COLORS.ink, 0.5),
          opacity: numberIn,
        }}
      >
        GitHub 上的 Star 数
      </div>

      <div style={{ position: 'absolute', left: SAFE_X, top: 780, width: 888 }}>
        {rows.map((row, i) => {
          const appear = enter(t, 14 + i * 8, fps);
          return (
            <Panel
              key={row.label}
              style={{
                height: 118,
                marginBottom: 18,
                padding: '0 34px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                opacity: appear,
                translate: `${(1 - appear) * 30}px 0`,
              }}
            >
              <span
                style={{
                  fontFamily: MONO_FONT_STACK,
                  fontSize: 20,
                  fontWeight: 600,
                  letterSpacing: '0.14em',
                  color: alpha(COLORS.ink, 0.44),
                }}
              >
                {row.label}
              </span>
              <span
                style={{
                  fontFamily: FONT_STACK,
                  fontSize: 44,
                  fontWeight: 800,
                  letterSpacing: '-0.03em',
                  color: COLORS.ink,
                }}
              >
                {row.value}
              </span>
            </Panel>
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
        数据截至 {stats.asOf} · 以仓库实时数据为准
      </div>
    </div>
  );
};
