import { useCurrentFrame } from 'remotion';
import { RealImageFrame } from '../../../components/MediaFrame';
import { alpha } from '../../../engine/color';
import { ease, grid, Heading, mono, ramp, row, Scene, useCurrentSegment, WindowBar } from '../../../scenes/SceneKit';
import { BrandLogo, CheckIcon, TerminalIcon } from '../../../styles/tactile-canvas/icons';
import { Panel, StickerTag } from '../../../styles/tactile-canvas/primitives';
import { COLORS } from '../../../styles/tactile-canvas/tokens';
import { w51Content, w51Projects } from '../schema';
import { frameFocus, spokenFocus } from './SellbirdScenes';

const uses = {
  unsloth: '本机调模型',
  sellbird: '跟进外联',
  langbot: '接进群聊',
  fframes: '写代码出片',
};

export const Recap = () => {
  const frame = useCurrentFrame();
  const {audioOffsetFrames, localSubtitles} = useCurrentSegment();
  const heading = ease(frame, audioOffsetFrames, 12);
  return (
    <Scene style={{padding: '0 24px', gap: 43}}>
      <div style={{opacity: heading, translate: `0 ${10 * (1 - heading)}px`}}>
        <Heading title="GitHub 本周热榜 · 4 项速览" />
      </div>
      <div style={grid('repeat(4, minmax(0, 1fr))', 24)}>
        {w51Content.projects.map(({id, name, media}, i) => {
          const {startFrame, endFrame} = localSubtitles[i];
          const focus = spokenFocus(frame, Math.max(audioOffsetFrames, startFrame), endFrame - 8);
          return (
            <Panel key={id} style={{padding: 8, ...frameFocus(focus),
              translate: `0 ${-8 * focus}px`, border: '6px solid ' + COLORS.paper,
              boxShadow: '0 8px 0 ' + alpha(COLORS.ink, 0.18)}}>
              <RealImageFrame src={media.thumbnail} alt={name + ' 官方项目预览'}
                height={222} objectFit="cover" objectPosition="center top" />
              <div style={{padding: '15px 13px 18px'}}>
                <div style={{...row, gap: 9, fontSize: 32, fontWeight: 890}}>
                  <BrandLogo name={id} size={31} />{name}
                </div>
                <div style={{marginTop: 8, fontSize: 26, fontWeight: 760,
                  color: focus > 0.5 ? COLORS.accent : COLORS.ink}}>{uses[id]}</div>
              </div>
            </Panel>
          );
        })}
      </div>
    </Scene>
  );
};

const {install, media} = w51Projects.fframes;
const assistants = ['Claude Code', 'Codex', 'Cursor'];

export const InstallDemo = () => {
  const frame = useCurrentFrame();
  const {audioOffsetFrames, localSubtitles: [command, skill, choose, tryIntro]} = useCurrentSegment();
  const typeStart = Math.max(audioOffsetFrames, command.startFrame);
  const typed = install.slice(0, Math.floor(install.length * ramp(frame, typeStart, skill.startFrame - typeStart)));
  const selectedAt = Math.round((choose.startFrame + choose.endFrame) / 2);
  const selected = frame >= selectedAt;
  const receipt = ease(frame, tryIntro.startFrame, 12);
  return (
    <Scene style={{padding: '0 24px'}}>
      <div style={{...grid('1040px minmax(0, 1fr)', 46), alignItems: 'center'}}>
        <Panel variant="ink" style={{overflow: 'hidden', boxShadow: '0 10px 0 ' + alpha(COLORS.ink, 0.26)}}>
          <WindowBar label="终端 · 技能安装演示" onInk right={<TerminalIcon size={26} />} />
          <div style={{padding: '31px 30px', display: 'grid', gap: 24}}>
            <div style={{...mono, fontSize: 34, fontWeight: 650, minHeight: 50, whiteSpace: 'nowrap'}}>
              <span style={{color: COLORS.accent, marginRight: 14}}>$</span>{typed}
              {typed.length < install.length && frame >= typeStart && <span style={{
                color: COLORS.accent, opacity: (frame - typeStart) % 16 < 10 ? 1 : 0.45,
              }}>▎</span>}
            </div>
            <div>
              <div style={{fontSize: 23, fontWeight: 730, marginBottom: 12,
                opacity: ease(frame, choose.startFrame, 10)}}>选择编码助手</div>
              <div style={grid('repeat(3, minmax(0, 1fr))', 14)}>
                {assistants.map((name, i) => {
                  const active = selected && name === 'Codex';
                  const visible = ease(frame, choose.startFrame + i * 3, 10);
                  return (
                    <div key={name} style={{...row, minHeight: 63, padding: '0 15px', gap: 10,
                      borderRadius: 14, background: active ? COLORS.paper : alpha(COLORS.paper, 0.1),
                      color: active ? COLORS.ink : COLORS.paper, fontSize: 26, fontWeight: 800,
                      opacity: visible, outline: '3px solid ' + alpha(COLORS.accent, active ? 1 : 0)}}>
                      <BrandLogo name={name} size={27} />{name}
                      {active && <CheckIcon size={24} color={COLORS.accent} style={{marginLeft: 'auto'}} />}
                    </div>
                  );
                })}
              </div>
            </div>
            <div style={{...row, ...mono, fontSize: 27, fontWeight: 750, gap: 12,
              paddingTop: 22, borderTop: '1px solid ' + alpha(COLORS.paper, 0.2), opacity: receipt}}>
              <CheckIcon size={30} color={COLORS.accent} />fframes skill installed
            </div>
          </div>
        </Panel>
        <div style={{position: 'relative', borderRadius: 26, ...frameFocus(receipt)}}>
          <RealImageFrame src={media.images.intro} alt="fframes 官方片头示例"
            height={315} objectFit="contain" />
          <StickerTag variant="ink" rotateDeg={2} fontSize={23}
            style={{position: 'absolute', right: 16, bottom: -17}}>片头预览</StickerTag>
        </div>
      </div>
    </Scene>
  );
};

export const Signoff = () => {
  const frame = useCurrentFrame();
  const {audioOffsetFrames, localSubtitles: [intro, repository, farewell]} = useCurrentSegment();
  const from = Math.max(audioOffsetFrames, intro.startFrame);
  const gather = ease(frame, from, repository.startFrame - from);
  const title = ease(frame, from, 19);
  const issue = ease(frame, farewell.startFrame, 15);
  const hint = ease(frame, repository.startFrame, 12);
  return (
    <Scene style={{alignItems: 'center', gap: 26}}>
      <div style={{...row, justifyContent: 'center', height: 115, gap: 58 - 34 * gather}}>
        {w51Content.projects.map(({id, name}, i) => {
          const pop = ease(frame, from + i * 3, 12);
          const distance = i - 1.5;
          return (
            <StickerTag key={id} variant={i % 2 === 0 ? 'ink' : 'paper'} fontSize={32}
              rotateDeg={distance * (6 - 3 * gather)}
              style={{gap: 12, padding: '16px 23px', borderRadius: 20, borderWidth: 6,
                opacity: pop, translate: `0 ${15 * (1 - pop) + 10 * Math.abs(distance) * gather}px`,
                boxShadow: '0 7px 0 ' + alpha(COLORS.ink, 0.18)}}>
              <BrandLogo name={id} size={35} />{name}
            </StickerTag>
          );
        })}
      </div>
      <Panel style={{padding: '33px 81px 36px', textAlign: 'center', border: '6px solid ' + COLORS.paper,
        opacity: title, translate: `0 ${18 * (1 - title)}px`, boxShadow: '0 10px 0 ' + alpha(COLORS.ink, 0.2)}}>
        <h1 style={{margin: '0 0 18px', fontSize: 102, lineHeight: 1.13, fontWeight: 950, letterSpacing: '-0.057em'}}>
          GitHub 本周热榜
        </h1>
        <StickerTag fontSize={28} rotateDeg={-2} style={{scale: 0.96 + 0.04 * issue}}>
          2026 W51 · 4 个开源新项目
        </StickerTag>
      </Panel>
      <div style={{fontSize: 28, fontWeight: 740, opacity: hint, translate: `0 ${8 * (1 - hint)}px`}}>
        项目地址与命令均在仓库主页
      </div>
    </Scene>
  );
};
