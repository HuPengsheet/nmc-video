import { Freeze, useCurrentFrame, useVideoConfig } from 'remotion';
import { AgentPromptBox } from '../components/AgentPromptBox';
import { MEDIA_FRAME_BORDER, RealImageFrame, RealVideoFrame } from '../components/MediaFrame';
import { EASE_CAMERA } from '../engine/camera';
import { alpha } from '../engine/color';
import { clamp01, enter } from '../engine/springs';
import { content, projects, type Project } from '../schema';
import { BrandLogo, StarIcon, numberLabel } from '../styles/tactile-canvas/icons';
import { Panel, StickerTag } from '../styles/tactile-canvas/primitives';
import { COLORS } from '../styles/tactile-canvas/tokens';
import { ease, grid, Heading, mono, ramp, row, Scene, useCurrentSegment } from './SceneKit';

const project = projects.openui;
const { media } = project;
const facts = content.openui;
const demo = media.videos.demo;
const demoSource = '来源：OpenUI 官方演示';

export const SpokenRepoRank = ({ project }: { project: Project }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { localSubtitles: [intro, stars] } = useCurrentSegment();
  const { repoScreenshot, repoSize, starsFocus } = project.media;
  const push = EASE_CAMERA(ramp(frame, stars.startFrame, (stars.endFrame - stars.startFrame) * 0.75));
  const stats = enter(frame, stars.startFrame, fps);
  const height = 660;
  const inset = MEDIA_FRAME_BORDER * 2;
  const imageHeight = height - inset;
  const imageWidth = imageHeight * repoSize.width / repoSize.height;
  const viewportWidth = imageWidth + (1584 - inset - imageWidth) * push;
  const left = (viewportWidth - imageWidth) / 2;
  const focusX = (starsFocus.left + starsFocus.width / 2) / 100;
  const focusY = (starsFocus.top + starsFocus.height / 2) / 100;
  const scale = 1 + 3.2 * push;
  const x = left + focusX * imageWidth;
  const y = focusY * imageHeight;
  const panX = Math.max((viewportWidth * 0.48 - x) * push,
    viewportWidth - x - (1 - focusX) * imageWidth * scale);
  const panY = Math.max((imageHeight * 0.49 - y) * push,
    imageHeight - y - (1 - focusY) * imageHeight * scale);

  return (
    <Scene style={{alignItems: 'center', opacity: 0.84 + 0.16 * ease(frame, intro.startFrame, 12)}}>
      <RealImageFrame src={repoScreenshot} alt={`${project.name} 的 GitHub 仓库主页`}
        width={viewportWidth + inset} height={height} sourceLabel="来源：GitHub"
        mediaStyle={{left, width: imageWidth, height: imageHeight}}
        transformOrigin={`${focusX * 100}% ${focusY * 100}%`} scale={scale} panX={panX} panY={panY}
        overlay={<div style={{position: 'absolute', right: 36, bottom: 35, display: 'grid',
          justifyItems: 'end', gap: 10, opacity: clamp01(stats * 1.6), scale: 0.82 + stats * 0.18,
          transformOrigin: 'right bottom'}}>
          <StickerTag variant="ink" fontSize={37} rotateDeg={2}>快照总计 {numberLabel(project.stars)} Star</StickerTag>
          <StickerTag fontSize={43} rotateDeg={-3} style={{gap: 10}}>
            本周 <StarIcon size={34} color={COLORS.paper} /> +{numberLabel(project.gain)}
          </StickerTag>
        </div>} />
    </Scene>
  );
};

export const OpenUiRank = () => <SpokenRepoRank project={project} />;

const TokenEvidence = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { audioOffsetFrames, localSubtitles: [, comparison, , saving] } = useCurrentSegment();
  const playbackRate = 3;
  // The footage holds on the first comparison frame so both real counters remain readable.
  const proofSourceFrame = 354;
  const startFrom = proofSourceFrame - Math.round(comparison.startFrame * demo.sourceFps / fps * playbackRate);
  return (
    <div style={{position: 'relative'}}>
      <Freeze frame={audioOffsetFrames} active={frame < audioOffsetFrames}>
        <RealVideoFrame {...demo} durationInFrames={proofSourceFrame + 1} startFrom={startFrom}
          playbackRate={playbackRate} height={470} objectFit="fill" dimOpacity={0.18}
          spotlights={[{from: comparison.startFrame, to: saving.endFrame - 1,
            box: {left: 9.7, top: 17.3, width: 16.8, height: 4.9},
            label: '729 vs 2,165 实测', labelPlacement: 'top'}]} />
      </Freeze>
      <span style={{position: 'absolute', left: 12, top: 'calc(100% + 12px)',
        color: alpha(COLORS.ink, 0.72), fontSize: 15, fontWeight: 700}}>{demoSource}</span>
    </div>
  );
};

const TokenSavings = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { localSubtitles: [, comparison, , saving] } = useCurrentSegment();
  const pop = enter(frame, comparison.startFrame, fps);
  const focus = clamp01(pop) * (1 - ease(frame, saving.endFrame - 8, 8));
  return (
    <Panel variant="ink" style={{height: 482, padding: '29px 35px', display: 'flex',
      flexDirection: 'column', justifyContent: 'center',
      outline: '4px solid ' + alpha(COLORS.accent, focus), scale: 1 + 0.025 * focus}}>
      <div style={{...row, flexWrap: 'nowrap', alignItems: 'baseline', gap: 0, whiteSpace: 'nowrap',
        fontSize: 145, fontWeight: 940, lineHeight: 1, letterSpacing: '-0.075em',
        scale: 0.92 + 0.08 * pop, transformOrigin: 'left center'}}>
        <span style={{marginRight: 8, letterSpacing: 0}}>−</span>
        <span>{facts.maxTokenSavings}</span>
        <span style={{color: COLORS.accent, marginLeft: 6}}>%</span>
      </div>
      <div style={{fontSize: 28, fontWeight: 830, marginTop: 13}}>官方对比 · 最高节省 Token</div>
      <div style={{display: 'grid', gap: 13, marginTop: 29, paddingTop: 23,
        borderTop: '1px solid ' + alpha(COLORS.paper, 0.22)}}>
        <div>
          <div style={{fontSize: 17, fontWeight: 730, color: alpha(COLORS.paper, 0.67)}}>JSON · 按字段描述按钮</div>
          <code style={{...mono, fontSize: 20, lineHeight: 1.6}}>{'{"type":"Button","props":{…}}'}</code>
        </div>
        <div>
          <div style={{fontSize: 17, fontWeight: 730, color: alpha(COLORS.paper, 0.67)}}>{facts.language} · 直接写按钮和参数</div>
          <code style={{...mono, fontSize: 20, lineHeight: 1.6}}>{'Button("提交", submit)'}</code>
        </div>
      </div>
    </Panel>
  );
};

export const OpenUiTokens = () => (
  <Scene style={{gap: 27}}>
    <Heading title="同一个按钮，表达更短" />
    <div style={{...grid('60fr 37fr', 50), alignItems: 'center'}}>
      <TokenEvidence />
      <TokenSavings />
    </div>
  </Scene>
);

export const OpenUiStream = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { audioOffsetFrames, localSubtitles: [stream, dashboard, slack, card] } = useCurrentSegment();
  const playbackRate = 3;
  const chartSourceFrame = 300;
  const startFrom = chartSourceFrame - Math.round(dashboard.startFrame * demo.sourceFps / fps * playbackRate);
  const streamPop = enter(frame, stream.startFrame, fps);
  const slackPop = enter(frame, slack.startFrame, fps);
  const streamOpacity = clamp01(streamPop * 1.55) * (1 - ease(frame, dashboard.endFrame - 8, 8));
  const slackOpacity = clamp01(slackPop * 1.55) * (1 - ease(frame, card.endFrame - 8, 8));
  return (
    <Scene style={{alignItems: 'center'}}>
      <Freeze frame={audioOffsetFrames} active={frame < audioOffsetFrames}>
        <RealVideoFrame {...demo} startFrom={startFrom} durationInFrames={379} playbackRate={playbackRate}
          width={1580} height={730} objectFit="fill" sourceLabel={demoSource}
          overlay={
            <>
              <StickerTag variant="ink" fontSize={27} rotateDeg={-2} style={{
                position: 'absolute', right: 24, bottom: 19,
                opacity: streamOpacity, scale: 0.88 + streamPop * 0.12,
              }}>
                边输出边画交互界面
              </StickerTag>
              <StickerTag variant="accent" fontSize={27} rotateDeg={2} style={{
                position: 'absolute', right: 24, bottom: 19, gap: 10,
                opacity: slackOpacity, scale: 0.88 + slackPop * 0.12,
              }}>
                <BrandLogo name="Slack" size={26} />Slack 原生可点卡片
              </StickerTag>
            </>
          } />
      </Freeze>
    </Scene>
  );
};

export const OpenUiStart = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { localSubtitles: [frameworks, names, setup, command, example] } = useCurrentSegment();
  const terminalFocus = ease(frame, command.startFrame, 8) * (1 - ease(frame, example.endFrame - 8, 8));
  return (
    <Scene>
      <div style={{...grid('53fr 44fr', 50), alignItems: 'center'}}>
        <RealImageFrame src={media.images.site} alt="OpenUI 官网和生成的预算仪表盘"
          height={620} objectFit="fill" sourceLabel="来源：openui.com" />
        <div style={{display: 'grid', gap: 26}}>
          <div style={{minHeight: 252}}>
            <div style={{borderRadius: 26, outline: '4px solid ' + alpha(COLORS.accent, terminalFocus),
              scale: 1 + 0.018 * terminalFocus}}>
              <AgentPromptBox text={facts.command} terminal start={setup.startFrame}
                finish={command.startFrame} confirm={command.startFrame} width={740} />
            </div>
          </div>
          <div style={grid('repeat(3, minmax(0, 1fr))', 15)}>
            {facts.frameworks.map((name, i) => {
              const pop = enter(frame, frameworks.startFrame + i * 2, fps);
              const focus = clamp01(pop) * (1 - ease(frame, names.endFrame - 8, 8));
              const named = i < 2 && frame >= names.startFrame && frame < names.endFrame;
              return <StickerTag key={name} variant={named ? 'accent' : 'paper'}
                fontSize={25} rotateDeg={0} style={{display: 'flex', height: 63, padding: 0, borderRadius: 999,
                  opacity: clamp01(pop * 1.55), outline: '3px solid ' + alpha(COLORS.accent, focus),
                  scale: 0.88 + pop * 0.12 + 0.045 * focus}}>
                {name.replace('Jetpack Compose', 'Compose')}
              </StickerTag>;
            })}
          </div>
        </div>
      </div>
    </Scene>
  );
};
