import { Easing, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { TrendingBoardCard } from '../components/GitHubChrome';
import { MEDIA_FRAME_BORDER, RealImageFrame } from '../components/MediaFrame';
import { enter, SPRING_POP } from '../engine/springs';
import { content, projects, type Project } from '../schema';
import { numberLabel, StarIcon } from '../styles/tactile-canvas/icons';
import { Panel, StickerTag } from '../styles/tactile-canvas/primitives';
import { COLORS } from '../styles/tactile-canvas/tokens';
import { ease, GlyphTile, grid, Heading, mono, muted, ramp, Rise, row, Scene, useCurrentSegment } from './SceneKit';

const HookBoard = ({ revealStart }: { revealStart: number }) => {
  const frame = useCurrentFrame();
  const { localSubtitles: [, , number] } = useCurrentSegment();
  const reveal = ease(frame, revealStart, number.endFrame - revealStart);
  const scrollY = interpolate(frame, [revealStart, number.endFrame], [0, 345], {
    easing: Easing.out(Easing.cubic), extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
  });
  return <TrendingBoardCard width={1576} height={676} blur={(1 - reveal) * 10} scrollY={scrollY}
    style={{position: 'absolute', left: 52, top: 17, opacity: 0.57 + reveal * 0.43}} />;
};

const HookMetric = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { audioOffsetFrames, localSubtitles: [, , number] } = useCurrentSegment();
  const countReached = number.startFrame + Math.round((number.endFrame - number.startFrame) / 4);
  const countProgress = ramp(frame, audioOffsetFrames, countReached - audioOffsetFrames);
  const count = Math.round(projects.orca.gain * Easing.out(Easing.quad)(countProgress));
  const pop = enter(frame, audioOffsetFrames, fps, SPRING_POP);
  const fade = ease(frame, countReached, number.endFrame - countReached);
  return (
    <div style={{
      position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24,
      opacity: 1 - fade, translate: `0 ${(1 - pop) * 48 - fade * 24}px`,
      scale: 0.9 + 0.1 * pop - 0.07 * fade,
    }}>
      <StickerTag variant="ink" rotateDeg={-2} fontSize={162} style={{
        gap: 20, lineHeight: 1, borderWidth: 8, borderRadius: 39, padding: '18px 39px 25px',
        letterSpacing: '-0.055em', fontWeight: 940,
      }}>
        <span style={{fontSize: 49, letterSpacing: 0}}>一周</span>
        <StarIcon size={82} color={COLORS.star} />
        <span>+{numberLabel(count)}</span>
      </StickerTag>
      <StickerTag variant="ink" rotateDeg={2} fontSize={36} style={{borderWidth: 7}}>Orca · 一周涨星</StickerTag>
    </div>
  );
};

export const Hook = () => {
  const { localSubtitles: [, leadIn, number] } = useCurrentSegment();
  const revealStart = Math.round((leadIn.startFrame + number.startFrame) / 2);
  return (
    <Scene style={{alignItems: 'center'}}>
      <HookBoard revealStart={revealStart} />
      <HookMetric />
    </Scene>
  );
};

const thumbnailAspect: Record<Project['id'], number> = {
  orca: 1998 / 1250,
  strata: 3200 / 1910,
  design: 2880 / 2000,
  openui: 1048 / 480,
  archify: 1440 / 810,
};

const OverviewCard = ({ project, active }: { project: Project; active: boolean }) => {
  const aspect = thumbnailAspect[project.id];
  const viewportWidth = (1680 - 4 * 24) / 5 - 36 - MEDIA_FRAME_BORDER * 2;
  const viewportHeight = 176 - MEDIA_FRAME_BORDER * 2;
  const width = Math.max(viewportWidth, viewportHeight * aspect);
  const height = width / aspect;
  return (
    <Panel style={{
      height: 449, padding: 15, display: 'flex', flexDirection: 'column', gap: 12,
      border: '3px solid ' + (active ? COLORS.accent : COLORS.paper),
      scale: active ? '1.028' : '1',
    }}>
      <RealImageFrame src={project.media.thumbnail} alt={`${project.name} 产品预览`} height={176}
        mediaStyle={{width, height, left: (viewportWidth - width) / 2, top: (viewportHeight - height) / 2}} />
      <div style={{...row, justifyContent: 'space-between', padding: '0 5px'}}>
        <GlyphTile name={project.id} size={43} dark={active} />
        <span style={{...mono, fontSize: 20, color: muted, fontWeight: 750}}>{String(project.rank).padStart(2, '0')}</span>
      </div>
      <div style={{
        display: 'flex', alignItems: 'center', minHeight: 70, padding: '0 5px',
        fontSize: project.id === 'design' ? 31 : 39, lineHeight: 1.02, fontWeight: 900, letterSpacing: '-0.045em',
      }}>{project.name}</div>
      <div style={{
        ...row, gap: 8, marginTop: 'auto', padding: '0 5px', whiteSpace: 'nowrap',
        fontSize: 40, lineHeight: 1.05, fontWeight: 850, letterSpacing: '-0.055em',
        color: active ? COLORS.accent : COLORS.ink,
      }}>
        <StarIcon size={23} color={COLORS.star} /> +{numberLabel(project.gain)}
      </div>
      <div style={{padding: '0 5px', fontSize: 19, fontWeight: 680, color: muted}}>{project.summary}</div>
    </Panel>
  );
};

export const Overview = () => {
  const frame = useCurrentFrame();
  const { audioOffsetFrames, localSubtitles: [, projectScan, strataMention, archifyMention] } = useCurrentSegment();
  const scanLength = projectScan.endFrame - projectScan.startFrame;
  const scanIndex = Math.floor((frame - projectScan.startFrame) * content.projects.length / scanLength);
  const active = frame >= archifyMention.startFrame ? 'archify'
    : frame >= strataMention.startFrame ? 'strata' : content.projects[scanIndex]?.id;
  return (
    <Scene>
      <Heading title={<>GitHub 本周热榜 <span style={{color: COLORS.accent}}>Top 5</span></>}
        aside={<StickerTag variant="paper" fontSize={22}>{content.issue} · 按周涨星</StickerTag>} />
      <div style={grid('repeat(5, minmax(0, 1fr))', 24)}>
        {content.projects.map((project, i) => (
          <Rise key={project.id} delay={audioOffsetFrames + i * 12} tilt={i % 2 ? 3 : -3}>
            <OverviewCard project={project} active={project.id === active} />
          </Rise>
        ))}
      </div>
    </Scene>
  );
};
