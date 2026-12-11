import { Easing, interpolateColors, useCurrentFrame } from 'remotion';
import { TrendingBoardCard } from '../../../components/GitHubChrome';
import { RealImageFrame } from '../../../components/MediaFrame';
import { EASE_CAMERA } from '../../../engine/camera';
import { alpha } from '../../../engine/color';
import { ease, GlyphTile, grid, Heading, mono, ramp, row, Scene, useCurrentSegment } from '../../../scenes/SceneKit';
import { numberLabel, StarIcon } from '../../../styles/tactile-canvas/icons';
import { Panel, StickerTag } from '../../../styles/tactile-canvas/primitives';
import { COLORS } from '../../../styles/tactile-canvas/tokens';
import { w51Content, w51Projects, type W51Project } from '../schema';

export const Hook = () => {
  const frame = useCurrentFrame();
  const { audioOffsetFrames, localSubtitles: [lead, gain, desktop, finish] } = useCurrentSegment();
  const { trendingScreenshot, trendingSize } = w51Content.media;
  const shown = ease(frame, audioOffsetFrames, (lead.endFrame - audioOffsetFrames) * 0.4);
  const countEnd = gain.startFrame + (gain.endFrame - gain.startFrame) * 0.55;
  const countProgress = ramp(frame, audioOffsetFrames, countEnd - audioOffsetFrames);
  const count = Math.round(w51Projects.unsloth.weeklyGain * Easing.out(Easing.cubic)(countProgress));
  const clear = ease(frame, desktop.startFrame, (desktop.endFrame - desktop.startFrame) * 0.33);
  const scroll = 448 * EASE_CAMERA(ramp(frame, desktop.startFrame, finish.endFrame - desktop.startFrame));

  return (
    <Scene style={{alignItems: 'center'}}>
      <TrendingBoardCard screenshot={trendingScreenshot} screenshotSize={trendingSize}
        width={1576} height={642} blur={8 * (1 - clear)} scrollY={scroll}
        sourceLabel="来源：GitHub Trending · 周榜快照" />
      <div style={{
        position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center', gap: 24,
        opacity: shown * (1 - clear), scale: 0.91 + 0.09 * shown - 0.04 * clear,
        translate: `0 ${23 * (1 - shown) - 31 * clear}px`,
      }}>
        <StickerTag variant="ink" rotateDeg={-3} fontSize={164} style={{
          minWidth: 674, gap: 24, lineHeight: 1, borderWidth: 9,
          borderRadius: 38, padding: '19px 37px 27px', letterSpacing: '-0.055em',
          boxShadow: `0 10px 0 ${alpha(COLORS.ink, 0.28)}`,
        }}>
          <StarIcon size={78} color={COLORS.star} />
          <span>+{numberLabel(count)}</span>
        </StickerTag>
        <StickerTag rotateDeg={2} fontSize={35} style={{borderWidth: 7}}>
          Unsloth · 一周涨星
        </StickerTag>
      </div>
    </Scene>
  );
};

const summary: Record<W51Project['id'], string> = {
  unsloth: '在本机跑模型和微调',
  sellbird: '写外联邮件并跟进回复',
  langbot: '把助手接进群聊',
  fframes: '写代码渲染视频',
};

const OverviewCard = ({ project, focus, shown }: { project: W51Project; focus: number; shown: number }) => (
  <Panel style={{
    minWidth: 0, height: 473, padding: 12, display: 'flex', flexDirection: 'column',
    border: `5px solid ${interpolateColors(focus, [0, 1], [COLORS.paper, COLORS.accent])}`,
    boxShadow: `0 8px 0 ${alpha(COLORS.ink, 0.15)}`,
    opacity: shown, scale: 1 + 0.02 * focus, translate: `0 ${18 * (1 - shown)}px`,
  }}>
    <RealImageFrame src={project.media.thumbnail} alt={`${project.name} 官方画面`} height={238}
      scale={project.id === 'unsloth' ? 1.15 : 1} />
    <div style={{...row, justifyContent: 'space-between', margin: '14px 9px 0'}}>
      <GlyphTile name={project.id} size={41} />
      <span style={{...mono, fontWeight: 750, fontSize: 21}}>#{String(project.rank).padStart(2, '0')}</span>
    </div>
    <div style={{margin: '6px 9px 1px', fontSize: 47, letterSpacing: '-0.045em', fontWeight: 900, lineHeight: 1.08}}>
      {project.name}
    </div>
    <div style={{...row, gap: 9, margin: '7px 9px 0', fontSize: 36, fontWeight: 850, lineHeight: 1.1}}>
      <StarIcon size={23} color={COLORS.star} />+{numberLabel(project.weeklyGain)}
    </div>
    <div style={{margin: '7px 9px 0', fontSize: 23, fontWeight: 690}}>{summary[project.id]}</div>
  </Panel>
);

const sweep = (frame: number, start: number, end: number) => {
  const duration = end - start;
  return ease(frame, start, duration * 0.24) * (1 - ease(frame, end - duration * 0.18, duration * 0.18));
};

export const Overview = () => {
  const frame = useCurrentFrame();
  const { audioOffsetFrames, postHoldFrames, localSubtitles: [all, firstPair, third, fourth] } = useCurrentSegment();
  const count = w51Content.projects.length;
  const slot = (all.endFrame - all.startFrame) / count;
  const split = (firstPair.startFrame + firstPair.endFrame) / 2;
  const projectWindows = [
    [firstPair.startFrame, split], [split, firstPair.endFrame],
    [third.startFrame, third.endFrame], [fourth.startFrame, fourth.endFrame],
  ];
  const enter = ease(frame, audioOffsetFrames, slot);

  return (
    <Scene style={{gap: 39, padding: '0 13px'}}>
      <div style={{opacity: enter, translate: `0 ${14 * (1 - enter)}px`}}>
        <Heading title={<>GitHub 本周热榜 <span style={{color: COLORS.accent}}>Top 4</span></>}
          aside={<StickerTag variant="paper" rotateDeg={2} fontSize={25}>2026 W51 · 按周涨星</StickerTag>} />
      </div>
      <div style={grid('repeat(4, minmax(0, 1fr))', 22)}>
        {w51Content.projects.map((project, index) => {
          const scanStart = all.startFrame + index * slot;
          const [start, end] = projectWindows[index];
          const focus = Math.max(
            sweep(frame, scanStart, scanStart + slot), sweep(frame, start, end),
            index === 0 ? ease(frame, fourth.endFrame, postHoldFrames / 2) : 0,
          );
          return <OverviewCard key={project.id} project={project} focus={focus}
            shown={ease(frame, audioOffsetFrames + index * slot * 0.28, slot)} />;
        })}
      </div>
    </Scene>
  );
};
