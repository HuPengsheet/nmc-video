import { Freeze, Sequence, useCurrentFrame } from 'remotion';
import { RealImageFrame, RealVideoFrame } from '../../../components/MediaFrame';
import { alpha } from '../../../engine/color';
import { ease, grid, mono, row, Scene, useCurrentSegment } from '../../../scenes/SceneKit';
import { BrandLogo, TerminalIcon } from '../../../styles/tactile-canvas/icons';
import { Panel, StickerTag } from '../../../styles/tactile-canvas/primitives';
import { COLORS } from '../../../styles/tactile-canvas/tokens';
import { w51Projects } from '../schema';
import { frameFocus, spokenFocus, W51RepoRank } from './SellbirdScenes';

const project = w51Projects.fframes;
const { images, videos } = project.media;
const matte = {background: COLORS.ink};

export const FframesRank = () => <W51RepoRank project={project} />;

export const FframesSpeed = () => {
  const frame = useCurrentFrame();
  const {audioOffsetFrames, localSubtitles: [code, svg, official, comparison]} = useCurrentSegment();
  const tree = ease(frame, svg.startFrame, 11);
  const benchmark = ease(frame, official.startFrame, 13);
  const multiplier = ease(frame, comparison.startFrame, 12);
  return (
    <Scene style={{padding: '0 24px'}}>
      <div style={{...grid('480px 1104px', 48), alignItems: 'center'}}>
        <Panel variant="ink" style={{padding: '35px 29px 38px', display: 'grid', gap: 17,
          boxShadow: '0 9px 0 ' + alpha(COLORS.ink, 0.24)}}>
          <div style={{opacity: ease(frame, Math.max(audioOffsetFrames, code.startFrame), 10)}}>
            <StickerTag variant="paper" rotateDeg={-3} fontSize={25} style={{gap: 10}}>
              <BrandLogo name="fframes" size={27} />Rust
            </StickerTag>
          </div>
          <div style={{fontSize: 38, fontWeight: 880, opacity: tree,
            translate: `0 ${10 * (1 - tree)}px`}}>SVG 树逐帧生成</div>
          <div style={{fontSize: 147, letterSpacing: '-0.045em', fontWeight: 940, color: COLORS.accent,
            fontVariantNumeric: 'tabular-nums', lineHeight: 0.99, opacity: multiplier,
            transformOrigin: 'left bottom', scale: 0.88 + 0.12 * multiplier}}>30×+</div>
          <div style={{fontSize: 28, fontWeight: 760, opacity: benchmark}}>官方实测快于 Remotion</div>
        </Panel>
        <div style={{position: 'relative'}}>
          <Freeze frame={audioOffsetFrames} active={frame < audioOffsetFrames}>
            <RealVideoFrame src={videos.intro.src} durationInFrames={360} sourceFps={30} loop
              height={12 + 1092 * 9 / 16} objectFit="fill" />
          </Freeze>
          <StickerTag variant="ink" fontSize={21} rotateDeg={2}
            style={{position: 'absolute', top: -18, right: 20}}>官方实录 · 1080p</StickerTag>
        </div>
      </div>
    </Scene>
  );
};

const gallery = [
  {src: images.intro, label: '片头动画'},
  {src: images.motion, label: 'Made of Motion'},
  {src: images.arm, label: '机械臂'},
  {src: images.signal, label: 'Signal Lab'},
  {src: images.marketing, label: '产品演示'},
  {src: images.shaders, label: '着色器'},
];
const galleryWidth = 1600;
const tileWidth = 506;
const tileHeight = 250;
const tileLeft = (index: number) => 21 + index % 3 * (tileWidth + 20);
const tileTop = (index: number) => 77 + Math.floor(index / 3) * (tileHeight + 20);
const motionTile = 1;

export const FframesGallery = () => {
  const frame = useCurrentFrame();
  const {audioOffsetFrames, localSubtitles: [examples, kinds, preview, result]} = useCurrentSegment();
  const zoom = ease(frame, preview.startFrame, Math.min(22, preview.endFrame - preview.startFrame));
  const tag = ease(frame, Math.max(audioOffsetFrames, examples.startFrame), 12);
  const caption = ease(frame, kinds.startFrame, 10);
  const videoTag = ease(frame, result.startFrame, 11);
  const playing = frame >= preview.startFrame;
  const width = tileWidth + (galleryWidth - tileWidth) * zoom;
  const height = tileHeight + (612 - tileHeight) * zoom;
  return (
    <Scene style={{alignItems: 'center'}}>
      <div style={{position: 'relative', width: galleryWidth, height: 660}}>
        {zoom < 1 && <>
          <StickerTag variant="ink" fontSize={27} rotateDeg={-2} style={{
            position: 'absolute', top: 9, left: 25, opacity: tag, scale: 0.88 + 0.12 * tag,
          }}>20+ 官方示例</StickerTag>
          {gallery.map(({src, label}, index) => index !== motionTile && (
            <RealImageFrame key={src} src={src} alt={label} width={tileWidth} height={tileHeight}
              style={{position: 'absolute', left: tileLeft(index), top: tileTop(index)}}
              objectFit="cover" overlay={<div style={{position: 'absolute', bottom: 12, left: 13, opacity: caption}}>
                <StickerTag variant="ink" fontSize={18} rotateDeg={0}>{label}</StickerTag>
              </div>} />
          ))}
        </>}
        <div style={{position: 'absolute', left: tileLeft(motionTile) * (1 - zoom),
          top: tileTop(motionTile) + (27 - tileTop(motionTile)) * zoom, width, height}}>
          {playing ? (
            <Sequence from={preview.startFrame} layout="none">
              <RealVideoFrame src={videos.motion.src} durationInFrames={360} sourceFps={30} loop
                width={width} height={height} objectFit="contain" mediaStyle={matte} />
            </Sequence>
          ) : (
            <RealImageFrame src={images.motion} alt={gallery[motionTile].label}
              width={width} height={height} objectFit="contain" mediaStyle={matte}
              overlay={<div style={{position: 'absolute', bottom: 12, left: 13, opacity: caption}}>
                <StickerTag variant="ink" fontSize={18} rotateDeg={0}>{gallery[motionTile].label}</StickerTag>
              </div>} />
          )}
          <StickerTag variant="ink" fontSize={21} rotateDeg={2} style={{position: 'absolute',
            top: -15, right: 23, opacity: videoTag, scale: 0.9 + 0.1 * videoTag}}>
            made-of-motion · 官方示例
          </StickerTag>
        </div>
      </div>
    </Scene>
  );
};

export const FframesSkill = () => {
  const frame = useCurrentFrame();
  const {audioOffsetFrames, localSubtitles: [install, , preview, adjust]} = useCurrentSegment();
  const start = Math.max(audioOffsetFrames, install.startFrame);
  const installFocus = spokenFocus(frame, start, preview.startFrame - 8);
  const previewFocus = spokenFocus(frame, preview.startFrame, adjust.endFrame);
  const command = ease(frame, start, 12);
  return (
    <Scene style={{padding: '0 26px'}}>
      <div style={{...grid('940px minmax(0, 1fr)', 48), alignItems: 'center'}}>
        <RealImageFrame src={images.site} alt="fframes 官网页首与视频框架介绍"
          height={12 + 928 * 2000 / 2880} objectFit="fill" />
        <div style={{display: 'grid', gap: 24}}>
          <Panel variant="ink" style={{...frameFocus(installFocus), padding: '22px 24px',
            boxShadow: '0 7px 0 ' + alpha(COLORS.ink, 0.22)}}>
            <div style={{...row, gap: 12, fontSize: 28, fontWeight: 830}}>
              <TerminalIcon size={29} />给编码助手装官方技能
            </div>
            <div style={{...mono, marginTop: 16, fontSize: 23, fontWeight: 650, opacity: command}}>
              <span style={{color: COLORS.accent, marginRight: 12}}>$</span>{project.install}
            </div>
          </Panel>
          <Panel style={{...frameFocus(previewFocus), padding: '15px 16px 14px',
            border: '6px solid ' + COLORS.paper, boxShadow: '0 7px 0 ' + alpha(COLORS.ink, 0.18)}}>
            <div style={{...row, gap: 12, fontSize: 28, fontWeight: 860, padding: '4px 10px 12px'}}>
              <BrandLogo name="fframes" size={30} />实时预览调片头节奏
            </div>
            <Freeze frame={preview.startFrame} active={frame < preview.startFrame}>
              <RealVideoFrame src={videos.intro.src} durationInFrames={360} sourceFps={30} loop
                startFrom={2 * videos.intro.sourceFps} height={317} objectFit="contain" mediaStyle={matte} />
            </Freeze>
          </Panel>
        </div>
      </div>
    </Scene>
  );
};
