import { useCurrentFrame, useVideoConfig } from 'remotion';
import { RepoCard } from '../components/RepoCard';
import { alpha } from '../engine/color';
import { enter, SCENE_PREROLL, SPRING_GENTLE } from '../engine/springs';
import { StarIcon, formatCount } from '../styles/tactile-canvas/icons';
import { Chip, Kicker, StickerTag } from '../styles/tactile-canvas/primitives';
import { COLORS, FONT_STACK, MONO_FONT_STACK } from '../styles/tactile-canvas/tokens';
import type { GithubProjectIntroProps } from '../schema';

type CtaProps = Pick<GithubProjectIntroProps, 'repo' | 'stats' | 'cta'>;

const SAFE_X = 96;

/** 08 结尾：仓库卡 + 地址贴纸。 */
export const CtaScene = ({ repo, stats, cta }: CtaProps) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame + SCENE_PREROLL;

  const headIn = enter(t, 2, fps);
  const cardIn = enter(t, 10, fps, SPRING_GENTLE);
  const urlIn = enter(t, 34, fps);
  const stickerIn = enter(t, 46, fps);

  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <div style={{ position: 'absolute', left: SAFE_X, top: 210 }}>
        <Kicker>去这里</Kicker>
      </div>

      <h2
        style={{
          position: 'absolute',
          left: SAFE_X,
          top: 300,
          margin: 0,
          fontFamily: FONT_STACK,
          fontSize: 100,
          fontWeight: 800,
          letterSpacing: '-0.055em',
          lineHeight: 1.08,
          color: COLORS.ink,
          opacity: headIn,
          translate: `0 ${(1 - headIn) * 28}px`,
          whiteSpace: 'pre-line',
        }}
      >
        {cta.headline}
      </h2>

      <div
        style={{
          position: 'absolute',
          left: 120,
          top: 500,
          opacity: cardIn,
          translate: `0 ${(1 - cardIn) * 44}px`,
          rotate: `${(1 - cardIn) * -1.2}deg`,
        }}
      >
        <RepoCard
          owner={repo.owner}
          name={repo.name}
          description={repo.description}
          stars={stats.stars}
          forks={stats.forks}
          license={stats.license}
        />

        <div
          style={{
            position: 'absolute',
            right: -34,
            top: -32,
            opacity: stickerIn,
            scale: String(0.6 + stickerIn * 0.4),
            rotate: `${(1 - stickerIn) * 12 + 4}deg`,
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
          position: 'absolute',
          left: 120,
          top: 900,
          opacity: urlIn,
          translate: `0 ${(1 - urlIn) * 18}px`,
        }}
      >
        <StickerTag fontSize={30} variant="accent" rotateDeg={-1.4}>
          <span style={{ fontFamily: MONO_FONT_STACK, fontSize: 30 }}>{repo.url}</span>
        </StickerTag>
      </div>

      <p
        style={{
          position: 'absolute',
          left: SAFE_X,
          top: 1030,
          margin: 0,
          fontFamily: FONT_STACK,
          fontSize: 32,
          fontWeight: 500,
          color: alpha(COLORS.ink, 0.56),
          opacity: urlIn,
        }}
      >
        {cta.subline}
      </p>

      <div
        style={{
          position: "absolute",
          left: SAFE_X,
          top: 1140,
          display: "flex",
          gap: 12,
          opacity: urlIn,
        }}
      >
        {["macOS", "Windows", "Linux"].map((platform) => (
          <Chip key={platform}>{platform}</Chip>
        ))}
      </div>

      <div
        style={{
          position: "absolute",
          left: SAFE_X,
          bottom: 380,
          fontFamily: MONO_FONT_STACK,
          fontSize: 19,
          fontWeight: 500,
          letterSpacing: '0.1em',
          color: alpha(COLORS.ink, 0.36),
          opacity: urlIn,
        }}
      >
        开源 · {stats.license} · 模型留在本地
      </div>
    </div>
  );
};
