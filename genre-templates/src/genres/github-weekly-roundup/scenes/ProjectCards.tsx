import { Img, staticFile, useCurrentFrame } from 'remotion';
import type { GithubWeeklyRoundupProps, Project, ShotOf } from '../schema';
import { alpha } from '../engine/color';
import { BrandLogo, StarIcon, numberLabel } from '../styles/tactile-canvas/icons';
import { Panel, StickerTag } from '../styles/tactile-canvas/primitives';
import { COLORS } from '../styles/tactile-canvas/tokens';
import { Heading, mono, Scene, row, ease, useCue } from './SceneKit';

const single = { whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' } as const;
const ProjectCard = ({ p, active, compact }: { p: Project; active: boolean; compact: boolean }) => {
  const color = p.featured ? COLORS.paper : COLORS.ink;
  const gain = (
    <div
      style={{
        ...row,
        gap: 8,
        fontSize: 22,
        fontWeight: 850,
        color: p.featured ? COLORS.paper : COLORS.accent,
      }}
    >
      <StarIcon size={22} color={COLORS.star} />+{numberLabel(p.gain)}
    </div>
  );
  return (
    <Panel
      variant={p.featured ? 'ink' : 'paper'}
      style={{
        width: 320,
        height: compact ? 396 : 490,
        flexShrink: 0,
        border: '6px solid ' + (active ? COLORS.accent : COLORS.paper),
        padding: compact ? '20px 14px' : '28px 14px',
      }}
    >
      <div
        style={{
          width: 280,
          height: 175,
          borderRadius: 14,
          overflow: 'hidden',
          display: 'grid',
          placeItems: 'center',
          background: alpha(color, 0.09),
        }}
      >
        {p.media?.thumbnail ? (
          <Img
            src={staticFile(p.media.thumbnail)}
            style={{ width: 280, height: 175, objectFit: 'contain' }}
          />
        ) : (
          <BrandLogo name={p.icon ?? p.id} size={84} />
        )}
      </div>
      <div style={{ ...row, justifyContent: 'space-between', marginTop: 12, height: compact ? 32 : 36 }}>
        <span style={{ ...mono, fontSize: 22, fontWeight: 800 }}>#{String(p.rank).padStart(2, '0')}</span>
        {compact ? (
          gain
        ) : (
          <div
            style={{
              background: alpha(color, p.featured ? 0.14 : 0.07),
              color,
              width: 36,
              height: 36,
              borderRadius: 10,
              display: 'grid',
              placeItems: 'center',
            }}
          >
            <BrandLogo name={p.icon ?? p.id} size={25} />
          </div>
        )}
      </div>
      <div style={{ ...single, fontSize: 32, fontWeight: 900, lineHeight: '38px', marginTop: 10 }}>
        {p.name}
      </div>
      {!compact && (
        <div style={{ ...single, ...mono, fontSize: 16, opacity: 0.7, marginTop: 6, lineHeight: '20px' }}>
          {p.repo}
        </div>
      )}
      <div
        style={{
          marginTop: compact ? 8 : 10,
          fontSize: 20,
          fontWeight: 600,
          lineHeight: '27px',
          height: 54,
          overflow: 'hidden',
          display: '-webkit-box',
          WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical',
        }}
      >
        {p.summary}
      </div>
      {!compact && <div style={{ marginTop: 12, height: 28 }}>{gain}</div>}
    </Panel>
  );
};

type Props<K extends 'overview' | 'recap' | 'signoff'> = {
  shot: ShotOf<K>;
  content: GithubWeeklyRoundupProps;
};
export const ProjectCards = ({ shot, content }: Props<'overview' | 'recap'>) => {
  const f = useCurrentFrame(),
    { projects } = content,
    compact = shot.kind === 'recap';
  const { cue, latest } = useCue(shot);
  const ids = cue?.projectIds ?? [];
  const active = projects.find((p) => ids.includes(p.id));
  const targeted = shot.cueStates?.some((c) => c.projectIds);
  const page = targeted
    ? Math.max(0, Math.floor(projects.findIndex((p) => latest?.projectIds?.includes(p.id)) / 5))
    : Math.floor((f * Math.ceil(projects.length / 5)) / shot.frames);
  return (
    <Scene style={{ gap: compact ? 24 : 28 }}>
      <Heading
        title={shot.title}
        detail={shot.detail}
        aside={
          compact ? null : (
            <StickerTag variant="ink" fontSize={24} rotateDeg={0}>
              {content.issue}
            </StickerTag>
          )
        }
      />
      <div style={{ ...row, justifyContent: 'center', gap: 20 }}>
        {projects.slice(page * 5, page * 5 + 5).map((p) => (
          <ProjectCard key={p.id} p={p} compact={compact} active={ids.includes(p.id)} />
        ))}
      </div>
      {compact && (
        <Panel
          variant="ink"
          style={{ ...row, gap: 24, height: 80, padding: '0 24px', fontSize: 30, fontWeight: 750 }}
        >
          <div style={{ width: 340, ...single }}>
            {active ? '#' + String(active.rank).padStart(2, '0') + '  ' + active.name : content.issue}
          </div>
          <div style={{ width: 1256, ...single }}>{active?.summary ?? shot.idleLabel ?? shot.title}</div>
        </Panel>
      )}
    </Scene>
  );
};

export const SignoffShot = ({ shot, content }: Props<'signoff'>) => {
  const frame = useCurrentFrame();
  const pages = Math.ceil(content.projects.length / 10);
  const page = Math.min(pages - 1, Math.floor((frame * pages) / Math.max(1, shot.frames - 30)));
  const items = content.projects.slice(10 * page, 10 * page + 10);
  return (
    <Scene style={{ alignItems: 'center', textAlign: 'center' }}>
      <div style={{ display: 'grid', gap: 18, marginTop: 102 }}>
        {[items.slice(0, 5), items.slice(5)]
          .filter((group) => group.length)
          .map((group, j) => (
            <div key={j} style={{ ...row, justifyContent: 'center', gap: 16 }}>
              {group.map((p, i) => (
                <StickerTag
                  key={p.id}
                  variant={p.featured ? 'accent' : 'ink'}
                  fontSize={28}
                  rotateDeg={0}
                  style={{ gap: 10, maxWidth: 316, boxSizing: 'border-box', opacity: ease(frame, i * 4, 6) }}
                >
                  <BrandLogo name={p.icon ?? p.id} size={26} />
                  <span style={{ ...single, minWidth: 0 }}>{p.name}</span>
                </StickerTag>
              ))}
            </div>
          ))}
      </div>
      <h1 style={{ fontSize: 84, fontWeight: 900, letterSpacing: '-0.05em', margin: 0 }}>{shot.title}</h1>
      <div style={{ fontSize: 28, color: COLORS.ink, fontWeight: 650 }}>{shot.subtitle ?? content.issue}</div>
    </Scene>
  );
};
