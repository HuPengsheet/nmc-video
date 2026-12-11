import { Freeze, Sequence, useCurrentFrame, useVideoConfig } from 'remotion';
import { RepoDetailShowcase } from '../components/GitHubChrome';
import { RealImageFrame, RealVideoFrame } from '../components/MediaFrame';
import { alpha } from '../engine/color';
import { enter, SCENE_PREROLL } from '../engine/springs';
import { content, projects } from '../schema';
import { BrandLogo } from '../styles/tactile-canvas/icons';
import { CheckPill, Chip, Panel } from '../styles/tactile-canvas/primitives';
import { COLORS } from '../styles/tactile-canvas/tokens';
import type { PacedSegment } from '../timeline';
import { ease, GlyphTile, grid, Heading, muted, Rise, row, Scene, useCurrentSegment } from './SceneKit';

const facts = content.strata;
const project = projects.strata;
const officialSource = '来源：Strata 官方';

export const StrataRank = () => {
  const { fps } = useVideoConfig();
  const { audioOffsetFrames, localSubtitles: [, starsCue] } = useCurrentSegment();
  const revealAt = audioOffsetFrames + Math.round(fps * 0.55);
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

type SubtitleCue = PacedSegment['localSubtitles'][number];

const cueEmphasis = (frame: number, cue: SubtitleCue, fps: number) => (
  enter(frame, cue.startFrame, fps) * (1 - ease(frame, cue.endFrame - 7, 7))
);

const outline = (emphasis: number, width: number) => ({
  outline: `${width}px solid ${alpha(COLORS.accent, Math.min(1, emphasis))}`,
  scale: 1 + emphasis * 0.035,
});

const MemoryCard = ({ value, label, icon, emphasis, dark = false }: {
  value: number; label: string; icon: string; emphasis: number; dark?: boolean;
}) => (
  <Panel variant={dark ? 'ink' : 'paper'} style={{
    height: '100%', padding: '24px 38px', display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    ...outline(emphasis, 5),
  }}>
    <div>
      <div style={{fontSize: 31, fontWeight: 800}}>{label}</div>
      <div style={{
        marginTop: 12, fontSize: 152, fontWeight: 920, letterSpacing: '-0.085em', lineHeight: 0.92,
        color: dark ? COLORS.paper : COLORS.accent,
      }}>
        {value} <span style={{fontSize: 54, letterSpacing: '-0.045em'}}>GiB</span>
      </div>
    </div>
    <div style={{alignSelf: 'flex-start'}}>
      {dark ? <BrandLogo name={icon} size={57} /> : <GlyphTile name={icon} size={65} dark />}
    </div>
  </Panel>
);

export const StrataQwen = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { localSubtitles: [, , vramCue, macCue] } = useCurrentSegment();
  return (
    <Scene style={{gap: 20}}>
      <Heading title={facts.qwen + ' · 350 亿参数'} />
      <div style={grid('58% 39%', 50.4)}>
        <RealImageFrame src={project.media.images.appChat}
          alt="Strata 客户端的本地模型对话和生成的 3D 体素宝塔花园"
          height={586} sourceLabel={officialSource} />
        <div style={{display: 'grid', gridTemplateRows: '1fr 1fr', gap: 22}}>
          <Rise delay={vramCue.startFrame + SCENE_PREROLL}>
            <MemoryCard value={facts.qwenVram} label="独立显卡 · 显存起步" icon="chip"
              emphasis={cueEmphasis(frame, vramCue, fps)} />
          </Rise>
          <Rise delay={macCue.startFrame + SCENE_PREROLL}>
            <MemoryCard value={facts.qwenMacMemory} label="Mac · 统一内存起步" icon="Apple" dark
              emphasis={cueEmphasis(frame, macCue, fps)} />
          </Rise>
        </div>
      </div>
    </Scene>
  );
};

export const StrataInkling = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { localSubtitles: [smallerCue, inklingCue, thresholdCue, vramCue] } = useCurrentSegment();
  return (
    <Scene>
      <div style={grid('60% 37%', 50.4)}>
        <RealImageFrame src={project.media.images.terminalMonitor}
          alt="Strata 终端里的显存、GPU 负载和内存监控"
          height={489} sourceLabel={officialSource} dimOpacity={0.18}
          spotlights={[{
            from: smallerCue.startFrame, to: thresholdCue.endFrame - 1,
            box: {left: 45.9, top: 26.7, width: 21.4, height: 15.9},
          }]} />
        <Panel style={{padding: '28px 38px', display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
          <h1 style={{fontSize: 51, letterSpacing: '-0.045em', lineHeight: 1.1, margin: 0}}>{facts.inkling}</h1>
          <Rise delay={vramCue.startFrame + SCENE_PREROLL} style={{
            margin: '14px -14px 0', padding: '8px 14px 10px', borderRadius: 18,
            ...outline(cueEmphasis(frame, vramCue, fps), 4),
          }}>
            <div style={{
              fontSize: 166, fontWeight: 930, letterSpacing: '-0.08em',
              lineHeight: 0.96, color: COLORS.accent,
            }}>
              {facts.inklingVram} <span style={{fontSize: 62, letterSpacing: '-0.045em'}}>GiB</span>
            </div>
            <div style={{fontSize: 34, fontWeight: 800, marginTop: 6}}>显存即可启动</div>
          </Rise>
          <Rise delay={inklingCue.startFrame + SCENE_PREROLL} style={{...row, gap: 11, marginTop: 22}}>
            <span style={{fontSize: 22, fontWeight: 790, color: muted, marginRight: 6}}>Packs</span>
            {facts.packs.map(({name}) => (
              <Chip key={name} style={{padding: '8px 15px', backgroundColor: COLORS.canvas, color: COLORS.ink}}>
                {name}
              </Chip>
            ))}
          </Rise>
        </Panel>
      </div>
    </Scene>
  );
};

export const StrataTools = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { audioOffsetFrames, localSubtitles: [installCue, chatCue, codingCue, accountCue] } = useCurrentSegment();
  const installEmphasis = cueEmphasis(frame, installCue, fps);
  const chatOpacity = ease(frame, chatCue.startFrame, 8) * (1 - ease(frame, chatCue.endFrame - 8, 8));
  // The official clip shows the garden controls. The separate client grab supplies the chat UI.
  const chatInset = <RealImageFrame src={project.media.images.appChat} alt="Strata 客户端的聊天记录"
    width={263} height={157} mediaStyle={{left: -91, width: 579, height: 346}}
    style={{position: 'absolute', top: 25, right: 22, borderRadius: 15, opacity: chatOpacity}} />;
  return (
    <Scene style={{gap: 24}}>
      <Heading title="本地模型，接进日常工具" />
      <div style={grid('56% 41%', 50.4)}>
        <Freeze frame={0} active={frame < audioOffsetFrames}>
          <RealVideoFrame {...project.media.videos.preview} height={546} sourceLabel="来源：Strata 官方演示"
            overlay={chatInset} />
        </Freeze>
        <Panel style={{
          padding: '28px 34px', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 26,
        }}>
          <div>
            <div style={{fontSize: 27, fontWeight: 850, marginBottom: 12}}>硬件支持</div>
            <div style={grid('1fr 1fr', 10)}>
              {facts.hardware.map((name) => (
                <Chip key={name} style={{
                  color: COLORS.ink, backgroundColor: COLORS.canvas, gap: 12, fontSize: 25, fontWeight: 820,
                }}>
                  <BrandLogo name={name} size={29} /> {name}
                </Chip>
              ))}
            </div>
          </div>
          <div>
            <div style={{fontSize: 27, fontWeight: 850, marginBottom: 12}}>操作系统</div>
            <div style={{...row, gap: 10}}>
              {['Windows', 'macOS', 'Linux'].map((name) => (
                <Chip key={name} style={outline(installEmphasis, 3)}>{name}</Chip>
              ))}
            </div>
          </div>
          <div style={{...row, gap: 10}}>
            {([
              ['一键安装', installCue], ['接编码工具', codingCue], ['无需账号', accountCue],
            ] as const).map(([label, cue]) => {
              const emphasis = cueEmphasis(frame, cue, fps);
              return <Rise key={label} delay={cue.startFrame + SCENE_PREROLL}>
                <div style={{borderRadius: 999, background: alpha(COLORS.accent, emphasis * 0.12), ...outline(emphasis, 3)}}>
                  <CheckPill>{label}</CheckPill>
                </div>
              </Rise>;
            })}
          </div>
        </Panel>
      </div>
    </Scene>
  );
};
