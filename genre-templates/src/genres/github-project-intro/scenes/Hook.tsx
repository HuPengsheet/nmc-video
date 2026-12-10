import { Easing, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { RepoCard } from '../components/RepoCard';
import { alpha } from '../engine/color';
import { enter, SPRING_GENTLE } from '../engine/springs';
import { Kicker, StickerTag } from '../styles/tactile-canvas/primitives';
import { COLORS, FONT_STACK, MONO_FONT_STACK } from '../styles/tactile-canvas/tokens';
import { StarIcon, formatCount } from '../styles/tactile-canvas/icons';
import type { GithubProjectIntroProps } from '../schema';

type HookProps = Pick<GithubProjectIntroProps, 'repo' | 'hook' | 'stats'>;

/** 01 开场：仓库身份卡 + 一句话定位 + 星数贴纸。 */
export const HookScene = ({ repo, hook, stats }: HookProps) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cardIn = enter(frame + 8, 0, fps, SPRING_GENTLE);
  const titleIn = enter(frame + 8, 10, fps);
  const subIn = enter(frame + 8, 18, fps);
  const stickerIn = enter(frame + 8, 40, fps);

  const stars = interpolate(frame, [12, 64], [0, stats.stars], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <div style={{ position: 'absolute', left: 120, top: 104 }}>
        <Kicker>{hook.kicker}</Kicker>
      </div>

      <div
        style={{
          position: 'absolute',
          left: 120,
          right: 120,
          top: 0,
          bottom: 0,
          display: 'flex',
          alignItems: 'center',
          gap: 84,
        }}
      >
        <div
          style={{
            position: 'relative',
            opacity: cardIn,
            translate: `0 ${(1 - cardIn) * 44}px`,
            rotate: `${(1 - cardIn) * -1.4}deg`,
          }}
        >
          <RepoCard
            owner={repo.owner}
            name={repo.name}
            description={repo.description}
            stars={stars}
            forks={stats.forks}
            language={stats.language}
            license={stats.license}
          />

          <div
            style={{
              position: 'absolute',
              right: -30,
              bottom: -30,
              opacity: stickerIn,
              scale: String(0.7 + stickerIn * 0.3),
              rotate: `${(1 - stickerIn) * 8 - 4}deg`,
            }}
          >
            <StickerTag fontSize={28} variant="accent">
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 12 }}>
                <StarIcon size={26} color={COLORS.paper} />
                <span style={{ fontFamily: MONO_FONT_STACK, fontSize: 28 }}>
                  {formatCount(stars)} stars
                </span>
              </span>
            </StickerTag>
          </div>
        </div>

        <div style={{ width: 660 }}>
          <div
            style={{
              opacity: titleIn,
              translate: `0 ${(1 - titleIn) * 32}px`,
            }}
          >
            <h1
              style={{
                margin: 0,
                fontFamily: FONT_STACK,
                fontSize:
                  hook.headline.length > 12 ? 64 : hook.headline.length > 9 ? 76 : 92,
                fontWeight: 800,
                lineHeight: 1.12,
                letterSpacing: '-0.045em',
                color: COLORS.ink,
                wordBreak: 'break-word',
                whiteSpace: 'pre-line',
              }}
            >
              {hook.headline}
            </h1>
            <div
              style={{
                marginTop: 26,
                width: 96 * titleIn,
                height: 10,
                borderRadius: 999,
                backgroundColor: COLORS.accent,
              }}
            />
          </div>

          <p
            style={{
              margin: '34px 0 0',
              maxWidth: 620,
              fontFamily: FONT_STACK,
              fontSize: 34,
              fontWeight: 500,
              lineHeight: 1.55,
              color: alpha(COLORS.ink, 0.62),
              opacity: subIn,
              translate: `0 ${(1 - subIn) * 20}px`,
            }}
          >
            {hook.subline}
          </p>
        </div>
      </div>
    </div>
  );
};
