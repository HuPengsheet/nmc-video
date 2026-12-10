import { useCurrentFrame, useVideoConfig } from 'remotion';
import { RepoCard } from '../components/RepoCard';
import { alpha } from '../engine/color';
import { enter, SCENE_PREROLL, SPRING_GENTLE } from '../engine/springs';
import { StarIcon, formatCount } from '../styles/tactile-canvas/icons';
import { Kicker, StickerTag } from '../styles/tactile-canvas/primitives';
import { COLORS, FONT_STACK, MONO_FONT_STACK } from '../styles/tactile-canvas/tokens';
import type { GithubProjectIntroProps } from '../schema';

type CtaProps = Pick<GithubProjectIntroProps, 'repo' | 'stats' | 'cta'>;

/** 06 结尾：仓库地址 + 行动号召。 */
export const CtaScene = ({ repo, stats, cta }: CtaProps) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame + SCENE_PREROLL;

  const headIn = enter(t, 4, fps);
  const cardIn = enter(t, 14, fps, SPRING_GENTLE);
  const urlIn = enter(t, 34, fps);
  const stickerIn = enter(t, 52, fps);

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        padding: '150px 120px 0',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
      }}
    >
      <Kicker>去这里</Kicker>

      <h2
        style={{
          margin: '30px 0 0',
          fontFamily: FONT_STACK,
          fontSize: 82,
          fontWeight: 800,
          letterSpacing: '-0.045em',
          lineHeight: 1.1,
          color: COLORS.ink,
          textAlign: 'center',
          whiteSpace: 'pre-line',
          opacity: headIn,
          translate: `0 ${(1 - headIn) * 26}px`,
        }}
      >
        {cta.headline}
      </h2>

      <p
        style={{
          margin: '16px 0 0',
          fontFamily: FONT_STACK,
          fontSize: 30,
          fontWeight: 500,
          color: alpha(COLORS.ink, 0.58),
          opacity: headIn,
        }}
      >
        {cta.subline}
      </p>

      <div
        style={{
          position: 'relative',
          marginTop: 44,
          opacity: cardIn,
          scale: String(0.94 + cardIn * 0.06),
        }}
      >
        <RepoCard
          owner={repo.owner}
          name={repo.name}
          description={repo.description}
          stars={stats.stars}
          forks={stats.forks}
          language={stats.language}
          license={stats.license}
          width={860}
        />

        <div
          style={{
            position: 'absolute',
            right: -46,
            top: -34,
            opacity: stickerIn,
            scale: String(0.7 + stickerIn * 0.3),
            rotate: `${(1 - stickerIn) * 10 + 3}deg`,
          }}
        >
          <StickerTag fontSize={26} variant="paper">
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
              <StarIcon size={24} color={COLORS.star} />
              <span style={{ fontFamily: MONO_FONT_STACK, fontSize: 26 }}>
                {formatCount(stats.stars)}
              </span>
            </span>
          </StickerTag>
        </div>
      </div>

      <div
        style={{
          marginTop: 40,
          opacity: urlIn,
          translate: `0 ${(1 - urlIn) * 18}px`,
        }}
      >
        <StickerTag fontSize={30} variant="accent" rotateDeg={-1.4}>
          <span style={{ fontFamily: MONO_FONT_STACK, fontSize: 30, letterSpacing: '-0.01em' }}>
            {repo.url}
          </span>
        </StickerTag>
      </div>
    </div>
  );
};
