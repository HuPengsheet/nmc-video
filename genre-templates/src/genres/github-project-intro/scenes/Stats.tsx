import { Easing, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { StatTile } from '../components/StatTile';
import { alpha } from '../engine/color';
import { enter, SCENE_PREROLL } from '../engine/springs';
import { formatCount } from '../styles/tactile-canvas/icons';
import { Kicker } from '../styles/tactile-canvas/primitives';
import { COLORS, FONT_STACK } from '../styles/tactile-canvas/tokens';
import type { GithubProjectIntroProps } from '../schema';

type StatsProps = Pick<GithubProjectIntroProps, 'stats'>;

const TILTS = [-1.2, 1, -0.8, 1.3] as const;

/** 04 数据：四格硬指标，随入场计数。 */
export const StatsScene = ({ stats }: StatsProps) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame + SCENE_PREROLL;
  const headIn = enter(t, 4, fps);

  const count = (delay: number, target: number) =>
    interpolate(t, [delay, delay + 42], [0, target], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.out(Easing.cubic),
    });

  const tiles = [
    { label: 'Stars', value: formatCount(count(14, stats.stars)), hint: '收藏数', emphasis: true },
    { label: 'Forks', value: formatCount(count(22, stats.forks)), hint: '派生数', emphasis: false },
    { label: 'Language', value: stats.language, hint: '主要语言', emphasis: false },
    { label: 'License', value: stats.license, hint: '开源协议', emphasis: false },
  ];

  return (
    <div style={{ position: 'absolute', inset: 0, padding: '112px 120px' }}>
      <Kicker>仓库现状</Kicker>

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
        现在的量级
      </h2>

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          marginTop: 86,
        }}
      >
        {tiles.map((tile, i) => {
          const appear = enter(t, 10 + i * 9, fps);
          return (
            <div
              key={tile.label}
              style={{
                opacity: appear,
                translate: `0 ${(1 - appear) * 48}px`,
                rotate: `${TILTS[i] * (1 - appear)}deg`,
              }}
            >
              <StatTile
                label={tile.label}
                value={tile.value}
                hint={tile.hint}
                emphasis={tile.emphasis}
              />
            </div>
          );
        })}
      </div>

      <div
        style={{
          position: 'absolute',
          left: 120,
          bottom: 96,
          fontFamily: FONT_STACK,
          fontSize: 22,
          fontWeight: 500,
          color: alpha(COLORS.ink, 0.42),
          opacity: enter(t, 46, fps),
        }}
      >
        数据截至 {stats.asOf} · 以仓库实时数据为准
      </div>
    </div>
  );
};
