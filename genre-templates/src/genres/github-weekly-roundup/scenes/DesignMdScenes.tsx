import { Easing, interpolate, Sequence, useCurrentFrame, useVideoConfig } from 'remotion';
import { RepoDetailShowcase } from '../components/GitHubChrome';
import { MEDIA_FRAME_BORDER, RealImageFrame } from '../components/MediaFrame';
import { alpha } from '../engine/color';
import { enter, SCENE_PREROLL } from '../engine/springs';
import { content, projects } from '../schema';
import { ArrowIcon, BrandLogo, CheckIcon } from '../styles/tactile-canvas/icons';
import { Chip, Panel, StickerTag } from '../styles/tactile-canvas/primitives';
import { COLORS, SHADOWS } from '../styles/tactile-canvas/tokens';
import { ease, grid, Heading, mono, muted, Rise, row, Scene, useCurrentSegment, WindowBar } from './SceneKit';

const facts = content.design;
const project = projects.design;
const source = '来源：getdesign.md';
const designPagePlane = (width: number) => ({width, height: width * 2000 / 2880});

export const DesignRank = () => {
  const { localSubtitles: [, nameCue, starsCue] } = useCurrentSegment();
  const revealAt = nameCue.startFrame;
  return (
    <Scene style={{alignItems: 'center'}}>
      <Sequence from={revealAt} layout="none">
        <Rise delay={SCENE_PREROLL}>
          <RepoDetailShowcase screenshot={project.media.repoScreenshot} screenshotSize={project.media.repoSize}
            starsFocus={project.media.starsFocus} stars={project.stars} gain={project.gain}
            durationInFrames={Math.max(1, Math.round((starsCue.startFrame - revealAt) / 0.36))} />
        </Rise>
      </Sequence>
    </Scene>
  );
};

export const DesignCatalog = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { localSubtitles: [countCue, , , anthropicCue, deepSeekCue] } = useCurrentSegment();
  return (
    <Scene>
      <div style={grid('32% 65%', 50.4)}>
        <div style={{display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
          <div style={{
            color: COLORS.accent, fontSize: 228, fontWeight: 930, lineHeight: 0.92, letterSpacing: '-0.085em',
          }}>{Math.round(facts.count * ease(frame, countCue.startFrame, fps * 0.73))}</div>
          <div style={{fontSize: 37, fontWeight: 830, marginTop: 20}}>套可读的 {facts.file} 规范</div>
          <div style={{...row, gap: 10, marginTop: 30}}>
            {([['Anthropic', anthropicCue], ['DeepSeek', deepSeekCue]] as const).map(([name, cue]) => {
              const emphasis = enter(frame, cue.startFrame, fps) * (1 - ease(frame, cue.endFrame - 7, 7));
              return <Chip key={name} style={{
                backgroundColor: COLORS.paper, color: COLORS.ink, boxShadow: SHADOWS.sticker,
                outline: `3px solid ${alpha(COLORS.accent, Math.min(1, emphasis))}`,
                scale: 1 + emphasis * 0.065,
              }}>{name}</Chip>;
            })}
          </div>
        </div>
        <RealImageFrame src={project.media.images.gallery} alt="getdesign.md 的网站设计画廊"
          height={660} sourceLabel={source} mediaStyle={designPagePlane(1092 - 2 * MEDIA_FRAME_BORDER)}
          panY={interpolate(frame, [countCue.startFrame, deepSeekCue.endFrame], [0, -48], {
            easing: Easing.inOut(Easing.cubic), extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
          })} />
      </div>
    </Scene>
  );
};

export const DesignCopy = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { localSubtitles: [, copyCue, readCue] } = useCurrentSegment();
  const flight = interpolate(frame, [readCue.startFrame, readCue.startFrame + fps * 0.85], [0, 1], {
    easing: Easing.inOut(Easing.cubic), extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
  });
  return (
    <Scene style={{gap: 20}}>
      <Heading title={'把 ' + facts.file + ' 放进项目根目录'} />
      <div style={grid('58% 4% 38%', 0)}>
        <RealImageFrame src={project.media.images.anthropic} alt="getdesign.md 上的 Anthropic DESIGN.md 页面"
          height={582} sourceLabel={source} mediaStyle={designPagePlane(1680 * 0.58 - 2 * MEDIA_FRAME_BORDER)} />
        <div style={{position: 'relative', zIndex: 1, display: 'grid', placeItems: 'center'}}>
          <ArrowIcon size={66} color={COLORS.accent} style={{
            opacity: ease(frame, copyCue.startFrame, fps * 0.45),
            translate: `${-11 + flight * 19}px 0`,
          }} />
        </div>
        <div style={{display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 20}}>
          <Panel>
            <WindowBar label="项目根目录 /" />
            <div style={{display: 'grid', gap: 12, padding: '20px 24px 24px'}}>
              <div style={{...row, ...mono, fontSize: 23, padding: '7px 12px'}}>
                <BrandLogo name="board" size={27} /> src/
              </div>
              <div style={{...row, ...mono, fontSize: 23, padding: '7px 12px'}}>
                <BrandLogo name="file" size={27} /> {facts.buildFile}
              </div>
              <div style={{
                display: 'flex', alignItems: 'center', height: 70, paddingLeft: 10,
                borderRadius: 15, border: '2px dashed ' + alpha(COLORS.accent, 0.48), boxSizing: 'border-box',
              }}>
                <StickerTag fontSize={32} rotateDeg={-1} style={{
                  position: 'relative', zIndex: 2, gap: 10, borderWidth: 7,
                  opacity: ease(frame, readCue.startFrame, fps * 0.35),
                  translate: `${-265 * (1 - flight)}px ${-90 * (1 - flight)}px`,
                  rotate: `${-9 + flight * 8}deg`,
                }}>
                  <BrandLogo name="file" size={29} /> {facts.file}
                </StickerTag>
              </div>
              <div style={{fontSize: 22, fontWeight: 680, color: muted, paddingTop: 4}}>
                {facts.buildFile} 管项目协作，{facts.file} 管页面设计
              </div>
            </div>
          </Panel>
          <Rise delay={readCue.startFrame + SCENE_PREROLL}>
            <Panel variant="ink" style={{padding: '18px 23px', fontSize: 31, fontWeight: 830}}>
              「先读 {facts.file} 再写页面」
            </Panel>
          </Rise>
        </div>
      </div>
    </Scene>
  );
};

export const DesignUi = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { localSubtitles: [plainTextCue, , assistantCue, referenceCue] } = useCurrentSegment();
  const detailPlane = {...designPagePlane(992), left: -164};
  const claudeFocus = ease(frame, assistantCue.startFrame, fps * 0.55);
  const anthropicFocus = ease(frame, plainTextCue.startFrame, fps * 0.55) * (1 - claudeFocus);
  return (
    <Scene>
      <div style={{...grid('1fr 1fr', 28), position: 'relative'}}>
        <RealImageFrame src={project.media.images.anthropic} alt="Anthropic 设计规范页"
          height={578} sourceLabel={source} mediaStyle={detailPlane}
          style={{outline: `2px solid ${alpha(COLORS.accent, anthropicFocus * 0.3)}`}} />
        <RealImageFrame src={project.media.images.claude} alt="Claude 设计规范页"
          height={578} mediaStyle={{...detailPlane, top: -86}}
          style={{outline: `2px solid ${alpha(COLORS.accent, claudeFocus * 0.3)}`}} />
        <Chip style={{
          position: 'absolute', left: '50%', bottom: -20, translate: '-50% 0',
          opacity: ease(frame, referenceCue.startFrame, fps * 0.55),
          padding: '12px 24px', gap: 12, fontSize: 26, fontWeight: 850,
          backgroundColor: COLORS.paper, color: COLORS.ink, boxShadow: SHADOWS.sticker,
        }}>
          <CheckIcon size={25} color={COLORS.accent} /> 纯文本可对照 · 字体 / 用色 / 组件统一
        </Chip>
      </div>
    </Scene>
  );
};
