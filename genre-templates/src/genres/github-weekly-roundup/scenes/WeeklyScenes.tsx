import { interpolate, useCurrentFrame } from 'remotion';
import { alpha } from '../engine/color';
import { EASE_CAMERA } from '../engine/camera';
import { ProjectCards, SignoffShot } from './ProjectCards';
import { Feature, Install } from './Layouts';
import { RepoDetailShowcase, TrendingBoardCard } from '../components/GitHubChrome';
import { AssetFrame } from '../components/MediaFrame';
import type { GithubWeeklyRoundupProps, Project, WeeklyShot } from '../schema';
import { CheckIcon, ForkIcon, StarIcon, numberLabel } from '../styles/tactile-canvas/icons';
import { CheckPill, Kicker, Panel, StickerTag } from '../styles/tactile-canvas/primitives';
import { COLORS, MONO_FONT_STACK } from '../styles/tactile-canvas/tokens';
import { GlyphTile, Heading, Rise, Scene, border, grid, mono, muted, row } from './SceneKit';

type RenderProps = {
  shot: WeeklyShot;
  content: GithubWeeklyRoundupProps;
  project?: Project;
};

const HookShot = ({
  shot,
  content,
}: {
  shot: Extract<WeeklyShot, { kind: 'hook' }>;
  content: GithubWeeklyRoundupProps;
}) => {
  const frame = useCurrentFrame();
  const top = content.projects[0];
  const screenshot = content.media?.trendingScreenshot;

  if (screenshot) {
    const reveal = interpolate(frame, [20, 62], [0, 1], {
      easing: EASE_CAMERA,
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    const info = shot.info?.filter((c) => frame >= c.revealAtFrame).at(-1);
    return (
      <Scene style={{ alignItems: 'center', gap: 12 }}>
        <div
          style={{
            ...row,
            justifyContent: 'center',
            height: 48,
            minHeight: 48,
            borderRadius: 24,
            padding: '0 28px',
            background: COLORS.ink,
            color: COLORS.paper,
            fontWeight: 800,
            fontSize: 26,
            opacity: info ? 1 : 0,
          }}
        >
          {info?.text}
        </div>
        <TrendingBoardCard
          screenshot={screenshot}
          screenshotSize={content.media?.trendingSize}
          blur={(1 - reveal) * 7}
          scrollY={reveal * (shot.scrollY ?? 120)}
        />
        {shot.highlightNumber && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'grid',
              placeItems: 'center',
              pointerEvents: 'none',
              opacity: 1 - reveal,
            }}
          >
            <StickerTag variant="paper" fontSize={88} rotateDeg={-2}>
              <StarIcon size={64} color={COLORS.star} />
              <span style={{ color: COLORS.accent }}>{shot.highlightNumber}</span>
              {shot.highlightLabel && (
                <span style={{ fontSize: 38, marginLeft: 10 }}>{shot.highlightLabel}</span>
              )}
            </StickerTag>
          </div>
        )}
      </Scene>
    );
  }

  return (
    <Scene align="center" style={{ gap: 34 }}>
      <Rise delay={0}>
        <Kicker>{shot.kicker}</Kicker>
      </Rise>
      <Rise delay={6}>
        <Heading
          title={shot.headline}
          detail={shot.detail ?? `${content.issue} · ${content.projects.length} 个精选开源项目`}
          aside={
            shot.highlightNumber ? (
              <StickerTag variant="accent" fontSize={44} rotateDeg={-2}>
                <StarIcon size={36} color={COLORS.paper} />
                {shot.highlightNumber}
              </StickerTag>
            ) : undefined
          }
        />
      </Rise>
      <Rise delay={14}>
        <Panel
          variant="paper"
          style={{
            padding: '32px 38px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 30,
          }}
        >
          <div style={{ ...row, gap: 22, minWidth: 0 }}>
            <GlyphTile name={top.icon ?? top.id} size={86} dark />
            <div style={{ minWidth: 0 }}>
              <div style={{ ...mono, fontSize: 21, color: muted, fontWeight: 650 }}>{top.repo}</div>
              <div style={{ fontSize: 42, fontWeight: 900, letterSpacing: '-0.03em', marginTop: 4 }}>
                {top.name}
              </div>
              <div style={{ fontSize: 24, color: muted, marginTop: 6 }}>{top.summary}</div>
            </div>
          </div>
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'flex-end',
              gap: 10,
              flexShrink: 0,
            }}
          >
            <StickerTag variant="ink" fontSize={28} rotateDeg={1.5}>
              总计 {numberLabel(top.stars)} Star
            </StickerTag>
            {shot.highlightLabel && (
              <div style={{ fontSize: 20, color: muted, fontWeight: 650 }}>{shot.highlightLabel}</div>
            )}
          </div>
        </Panel>
      </Rise>
    </Scene>
  );
};

const ProjectRankShot = ({
  shot,
  project,
}: {
  shot: Extract<WeeklyShot, { kind: 'project-rank' }>;
  project: Project;
}) => {
  const repoScreenshot = project.media?.repoScreenshot;
  if (repoScreenshot) {
    return (
      <Scene style={{ gap: 28 }}>
        <Rise delay={0}>
          <Heading
            title={shot.title}
            detail={shot.detail ?? project.summary}
            aside={
              shot.badge ? (
                <StickerTag variant="accent" fontSize={26} rotateDeg={-2}>
                  {shot.badge}
                </StickerTag>
              ) : undefined
            }
          />
        </Rise>
        <RepoDetailShowcase project={project} push={shot.push} />
      </Scene>
    );
  }

  return (
    <Scene align="center">
      <Rise delay={0}>
        <Heading
          title={shot.title}
          detail={shot.detail ?? project.summary}
          aside={
            shot.badge ? (
              <StickerTag variant="accent" fontSize={28} rotateDeg={-2}>
                {shot.badge}
              </StickerTag>
            ) : undefined
          }
        />
      </Rise>
      <Rise delay={10}>
        <Panel
          variant="paper"
          style={{
            padding: '38px 44px',
            display: 'grid',
            gridTemplateColumns: '1.35fr 1fr',
            gap: 36,
            alignItems: 'center',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div style={{ ...row, gap: 20 }}>
              <GlyphTile name={project.icon ?? project.id} size={84} dark />
              <div>
                <div style={{ ...mono, fontSize: 22, color: muted, fontWeight: 700 }}>{project.repo}</div>
                <div style={{ fontSize: 48, fontWeight: 900, letterSpacing: '-0.03em' }}>{project.name}</div>
              </div>
            </div>
            <p style={{ margin: 0, fontSize: 28, lineHeight: 1.45, color: alpha(COLORS.ink, 0.8) }}>
              {project.summary}
            </p>
            {project.tags.length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
                {project.tags.map((tag) => (
                  <CheckPill key={tag}>{tag}</CheckPill>
                ))}
              </div>
            )}
          </div>
          <div
            style={{ display: 'flex', flexDirection: 'column', gap: 18, borderLeft: border, paddingLeft: 36 }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
              <span style={{ ...mono, fontSize: 20, color: muted }}>本周新增</span>
              <span style={{ fontSize: 56, fontWeight: 900, color: COLORS.accent }}>
                +{numberLabel(project.gain)}
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
              <span style={{ ...mono, fontSize: 20, color: muted }}>总计 Stars</span>
              <span style={{ ...row, gap: 10, fontSize: 38, fontWeight: 850 }}>
                <StarIcon size={30} color={COLORS.star} />
                {numberLabel(project.stars)}
              </span>
            </div>
            {project.forks !== undefined && (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                <span style={{ ...mono, fontSize: 20, color: muted }}>Forks</span>
                <span style={{ ...row, gap: 10, fontSize: 32, fontWeight: 800 }}>
                  <ForkIcon size={24} />
                  {numberLabel(project.forks)}
                </span>
              </div>
            )}
            {(project.language || project.license) && (
              <div style={{ ...mono, fontSize: 20, color: muted, marginTop: 6 }}>
                {[project.language, project.license].filter(Boolean).join(' · ')}
              </div>
            )}
          </div>
        </Panel>
      </Rise>
    </Scene>
  );
};

const LegacyFeature = ({ shot }: { shot: Extract<WeeklyShot, { kind: 'project-feature' }> }) => {
  const hasMedia = Boolean(shot.media);
  const hasMetric = Boolean(shot.metricValue);

  return (
    <Scene align="center">
      <Rise delay={0}>
        <Heading title={shot.title} detail={shot.detail} />
      </Rise>
      <div style={grid(hasMedia ? '1.35fr 1fr' : hasMetric ? '0.9fr 1.3fr' : '1fr', 28)}>
        {shot.media && (
          <Rise delay={8}>
            <AssetFrame asset={shot.media} width={937} height={470} />
            <div style={{ color: muted, fontSize: 15, lineHeight: '24px' }}>
              {[shot.media.sourceLabel, shot.media.badge].filter(Boolean).join(' · ')}
            </div>
          </Rise>
        )}

        {!shot.media && hasMetric && (
          <Rise delay={8}>
            <Panel
              variant="ink"
              style={{
                height: '100%',
                padding: '36px 40px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                gap: 14,
                boxSizing: 'border-box',
              }}
            >
              <div
                style={{
                  fontSize: 120,
                  fontWeight: 900,
                  lineHeight: 1,
                  color: COLORS.accent,
                  letterSpacing: '-0.05em',
                }}
              >
                {shot.metricValue}
              </div>
              {shot.metricLabel && (
                <div style={{ fontSize: 28, fontWeight: 700, opacity: 0.85 }}>{shot.metricLabel}</div>
              )}
            </Panel>
          </Rise>
        )}

        <Rise delay={14}>
          <Panel
            variant="paper"
            style={{
              height: '100%',
              padding: '30px 34px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: 22,
              boxSizing: 'border-box',
            }}
          >
            {shot.media && hasMetric && (
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 16 }}>
                <span
                  style={{ fontSize: 64, fontWeight: 900, color: COLORS.accent, letterSpacing: '-0.04em' }}
                >
                  {shot.metricValue}
                </span>
                {shot.metricLabel && (
                  <span style={{ fontSize: 24, color: muted, fontWeight: 700 }}>{shot.metricLabel}</span>
                )}
              </div>
            )}
            {shot.bullets.length > 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                {shot.bullets.map((bullet, i) => (
                  <div key={bullet} style={{ ...row, alignItems: 'flex-start', gap: 16 }}>
                    <span
                      style={{
                        width: 38,
                        height: 38,
                        borderRadius: 12,
                        flexShrink: 0,
                        display: 'grid',
                        placeItems: 'center',
                        background: i === 0 ? COLORS.accent : COLORS.ink,
                        color: COLORS.paper,
                        fontFamily: MONO_FONT_STACK,
                        fontSize: 18,
                        fontWeight: 800,
                      }}
                    >
                      <CheckIcon size={20} color={COLORS.paper} />
                    </span>
                    <span style={{ fontSize: 27, fontWeight: 700, lineHeight: 1.38 }}>{bullet}</span>
                  </div>
                ))}
              </div>
            )}
            {shot.tags.length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
                {shot.tags.map((tag) => (
                  <CheckPill key={tag}>{tag}</CheckPill>
                ))}
              </div>
            )}
          </Panel>
        </Rise>
      </div>
    </Scene>
  );
};

export const WeeklyScene = ({ shot, content, project }: RenderProps) => {
  switch (shot.kind) {
    case 'hook':
      return <HookShot shot={shot} content={content} />;
    case 'overview':
      return <ProjectCards shot={shot} content={content} />;
    case 'project-rank':
      return <ProjectRankShot shot={shot} project={project ?? content.projects[0]} />;
    case 'project-feature':
      return shot.layout || shot.mediaStages ? <Feature shot={shot} /> : <LegacyFeature shot={shot} />;
    case 'project-install':
      return <Install shot={shot} />;
    case 'recap':
      return <ProjectCards shot={shot} content={content} />;
    case 'signoff':
      return <SignoffShot shot={shot} content={content} />;
  }
};
