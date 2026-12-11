import { Freeze, useCurrentFrame, useVideoConfig } from 'remotion';
import { MEDIA_FRAME_BORDER, RealImageFrame, RealVideoFrame } from '../components/MediaFrame';
import { alpha } from '../engine/color';
import { clamp01, enter } from '../engine/springs';
import { content, projects } from '../schema';
import { BrandLogo, CheckIcon, StarIcon } from '../styles/tactile-canvas/icons';
import { Panel, StickerTag } from '../styles/tactile-canvas/primitives';
import { COLORS } from '../styles/tactile-canvas/tokens';
import { ease, grid, row, Scene, useCurrentSegment } from './SceneKit';
import { SpokenRepoRank } from './OpenUiScenes';

const project = projects.archify;
const { media } = project;
const facts = content.archify;

export const ArchifyRank = () => <SpokenRepoRank project={project} />;

const ArchifyGallery = () => {
  const { localSubtitles: [, , , nodes, connections] } = useCurrentSegment();
  return (
    <div style={{position: 'relative'}}>
      <RealImageFrame src={media.images.gallery} alt="Agent Tool Call 交互流程图" height={652} objectFit="fill"
        dimOpacity={0.18} spotlights={[{from: nodes.startFrame, to: connections.endFrame - 1,
          box: {left: 51.1, top: 59.5, width: 41.3, height: 17.4}}]} />
      <span style={{position: 'absolute', left: 12, top: 'calc(100% + 12px)',
        color: alpha(COLORS.ink, 0.72), fontSize: 15, fontWeight: 700}}>来源：archify.si</span>
    </div>
  );
};

const ArchifyInteractiveProof = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { audioOffsetFrames, localSubtitles: [, , interactive] } = useCurrentSegment();
  const proof = media.videos.liveProof;
  const playbackRate = 0.5;
  // Cue in on the Cache Miss Request sequence and hold before the source fades out.
  const startFrom = 115 - Math.round(interactive.startFrame * proof.sourceFps / fps * playbackRate);
  const pop = enter(frame, interactive.startFrame, fps);
  return (
    <div style={{display: 'grid', gap: 20}}>
      <Freeze frame={audioOffsetFrames} active={frame < audioOffsetFrames}>
        <RealVideoFrame {...proof} startFrom={startFrom} playbackRate={playbackRate} durationInFrames={147}
          height={390} objectFit="fill" />
      </Freeze>
      <div style={{...row, justifyContent: 'space-between', gap: 10, padding: '0 9px'}}>
        <span style={{color: alpha(COLORS.ink, 0.72), fontSize: 15, fontWeight: 700}}>来源：Archify 官方演示</span>
        <StickerTag variant="ink" rotateDeg={2} fontSize={25} style={{gap: 9,
          opacity: clamp01(pop * 1.5), scale: 0.9 + pop * 0.1}}>
          <BrandLogo name="branching" size={25} />交互网页 · 点开看模块关系
        </StickerTag>
      </div>
    </div>
  );
};

export const ArchifyMap = () => (
  <Scene>
    <div style={{...grid('56fr 41fr', 50), alignItems: 'center'}}>
      <ArchifyGallery />
      <ArchifyInteractiveProof />
    </div>
  </Scene>
);

const diagrams = [
  {src: media.images.architecture, title: '架构图', aspect: 2752 / 1544},
  {src: media.images.dataflow, title: '数据流图', aspect: 2752 / 1968},
  {src: media.images.sequence, title: '时序图', aspect: 2752 / 2558},
  {src: media.images.erd, title: '实体关系图', aspect: 2400 / 1397},
  {src: media.images.class, title: '类图', aspect: 2400 / 1330},
  {src: media.images.lifecycle, title: '生命周期图', aspect: 2692 / 1168},
];

const DiagramPhoto = ({ diagram, from, to }: {
  diagram: (typeof diagrams)[number]; from: number; to: number;
}) => {
  const frame = useCurrentFrame();
  const active = frame >= from && frame < to;
  const focus = active ? 1 : 0.34 * (1 - ease(frame, to, 4)) * Number(frame >= to);
  const height = 275;
  const viewportWidth = (1680 - 2 * 16) / 3 - 2 * MEDIA_FRAME_BORDER;
  const viewportHeight = height - 2 * MEDIA_FRAME_BORDER;
  const imageWidth = Math.min(viewportWidth, viewportHeight * diagram.aspect);
  const imageHeight = imageWidth / diagram.aspect;
  return (
    <RealImageFrame src={diagram.src} alt={diagram.title} objectFit="fill" height={height}
      mediaStyle={{width: imageWidth, height: imageHeight,
        left: (viewportWidth - imageWidth) / 2, top: (viewportHeight - imageHeight) / 2}}
      style={{scale: 1 + 0.028 * focus, zIndex: active ? 1 : 0,
        outline: '4px solid ' + alpha(COLORS.accent, focus)}} />
  );
};

export const ArchifyTypes = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { localSubtitles: [types, pr, sharing, video] } = useCurrentSegment();
  const scanFrame = (index: number) => types.startFrame +
    Math.floor(index * (types.endFrame - types.startFrame) / diagrams.length);
  const diagramFeatures = [
    {label: facts.styleCount + ' 种单页风格', from: types.startFrame, to: scanFrame(3)},
    {label: '架构诊断', from: scanFrame(3), to: types.endFrame},
    {label: 'PR 导览', from: pr.startFrame, to: pr.endFrame},
    {label: facts.resolution + ' 视频', from: sharing.startFrame, to: video.endFrame},
  ];
  return (
    <Scene style={{gap: 15}}>
      <div style={{display: 'flex', justifyContent: 'center'}}>
        <StickerTag variant="ink" fontSize={31} rotateDeg={-2} style={{gap: 10}}>
          <StarIcon color={COLORS.star} size={31} />{facts.diagramCount} 种图表
        </StickerTag>
      </div>
      <div style={grid('repeat(3, minmax(0, 1fr))', 16)}>
        {diagrams.map((diagram, i) => <DiagramPhoto key={diagram.src} diagram={diagram}
          from={scanFrame(i)} to={scanFrame(i + 1)} />)}
      </div>
      <div style={{...row, gap: 16, justifyContent: 'center'}}>
        {diagramFeatures.map(({label, from, to}) => {
          const pop = enter(frame, from, fps);
          const focused = frame >= from && frame < to;
          return <StickerTag key={label} variant={focused ? 'accent' : 'paper'} rotateDeg={0}
            fontSize={25} style={{gap: 9, borderRadius: 999, scale: focused ? 1 + 0.06 * pop : 1}}>
            <CheckIcon color={focused ? COLORS.paper : COLORS.accent} size={24} />{label}
          </StickerTag>;
        })}
      </div>
    </Scene>
  );
};

const InstallCount = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { localSubtitles: [, install, count] } = useCurrentSegment();
  const pop = enter(frame, install.startFrame, fps);
  const focus = clamp01(pop) * (1 - ease(frame, count.endFrame - 8, 8));
  return (
    <Panel style={{border: '6px solid ' + COLORS.paper, padding: '24px 31px 29px',
      outline: '4px solid ' + alpha(COLORS.accent, focus)}}>
      <div style={{...row, gap: 13, fontSize: 26, fontWeight: 830}}>
        <BrandLogo name="archify" size={34} />skills.sh 安装量
      </div>
      <div style={{fontSize: 168, lineHeight: 1.06, fontWeight: 940, letterSpacing: '-0.08em',
        whiteSpace: 'nowrap', color: COLORS.accent, transformOrigin: 'left center',
        scale: 0.87 + pop * 0.13}}>
        {facts.installs}
      </div>
    </Panel>
  );
};

export const ArchifyInstalls = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { localSubtitles: [intro, , , assistants, connection] } = useCurrentSegment();
  const reveal = enter(frame, intro.startFrame, fps);
  const pop = enter(frame, assistants.startFrame, fps);
  const focusing = frame >= assistants.startFrame && frame < connection.endFrame;
  return (
    <Scene>
      <div style={{...grid('56fr 41fr', 50), alignItems: 'center'}}>
        <RealImageFrame src={media.images.hero} alt="Archify 官方架构图展示"
          height={532} objectFit="fill" sourceLabel="来源：Archify 官方" />
        <div style={{display: 'grid', gap: 23}}>
          <InstallCount />
          <div style={{...row, flexWrap: 'wrap', columnGap: 11, rowGap: 12, opacity: clamp01(reveal * 1.55)}}>
            {facts.assistants.map((name) => {
              const focused = focusing && (name === 'Codex' || name === 'Cursor');
              return <StickerTag key={name} variant={focused ? 'accent' : 'paper'} rotateDeg={0}
                fontSize={23} style={{gap: 8, borderRadius: 999, scale: focused ? 1 + 0.065 * pop : 1}}>
                <BrandLogo name={name} size={25} />{name}
              </StickerTag>;
            })}
          </div>
        </div>
      </div>
    </Scene>
  );
};
