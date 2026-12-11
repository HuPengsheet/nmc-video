import { useCurrentFrame } from 'remotion';
import { RealImageFrame } from '../../../components/MediaFrame';
import { alpha } from '../../../engine/color';
import { ease, grid, mono, ramp, row, Scene, useCurrentSegment, WindowBar } from '../../../scenes/SceneKit';
import { CheckIcon, TerminalIcon } from '../../../styles/tactile-canvas/icons';
import { Panel, StickerTag } from '../../../styles/tactile-canvas/primitives';
import { COLORS } from '../../../styles/tactile-canvas/tokens';
import { w51Projects } from '../schema';
import { frameFocus, spokenFocus, W51RepoRank } from './SellbirdScenes';

const project = w51Projects.langbot;
const { images } = project.media;

export const LangBotRank = () => <W51RepoRank project={project} />;

const channelGroups = [
  {title: '国内办公群', channels: ['飞书', '钉钉', '企业微信', 'QQ']},
  {title: '海外频道', channels: ['Slack', 'Discord', 'Telegram', 'LINE']},
];

export const LangBotChannels = () => {
  const frame = useCurrentFrame();
  const {audioOffsetFrames, localSubtitles: [domestic, , overseas, last]} = useCurrentSegment();
  const cues = [
    {from: Math.max(audioOffsetFrames, domestic.startFrame), to: overseas.startFrame - 8},
    {from: overseas.startFrame, to: last.endFrame},
  ];
  return (
    <Scene style={{padding: '0 26px'}}>
      <div style={{...grid('1020px minmax(0, 1fr)', 46), alignItems: 'center'}}>
        <RealImageFrame src={images.overviewZh} alt="LangBot 官方中文全景图"
          height={642} objectFit="contain" />
        <div style={{display: 'grid', gap: 25}}>
          {channelGroups.map(({title, channels}, index) => {
            const {from, to} = cues[index];
            const focus = spokenFocus(frame, from, to);
            return (
              <Panel key={title} style={{padding: '19px 22px 22px', ...frameFocus(focus),
                border: '6px solid ' + COLORS.paper, boxShadow: '0 7px 0 ' + alpha(COLORS.ink, 0.18)}}>
                <div style={{fontSize: 27, fontWeight: 860, marginBottom: 13}}>{title}</div>
                <div style={grid('repeat(2, minmax(0, 1fr))', 10)}>
                  {channels.map((name, i) => {
                    const light = focus * ease(frame, from + i * 3, 9);
                    return (
                      <div key={name} style={{...row, justifyContent: 'center', gap: 8, height: 53,
                        fontSize: 25, fontWeight: 780, borderRadius: 13, background: COLORS.canvas,
                        boxShadow: 'inset 0 0 0 2px ' + alpha(COLORS.accent, light),
                        color: light > 0.5 ? COLORS.accent : COLORS.ink}}>
                        {name}
                      </div>
                    );
                  })}
                </div>
              </Panel>
            );
          })}
        </div>
      </div>
    </Scene>
  );
};

// Dify Agent card measured on the 2880×2000 market capture.
const difyBox = {
  left: 1853 / 2880 * 100, top: 1273 / 2000 * 100,
  width: 791 / 2880 * 100, height: 322 / 2000 * 100,
};

const integrations = ['Dify', 'n8n', 'DeepSeek', 'Ollama'];

export const LangBotWorkflow = () => {
  const frame = useCurrentFrame();
  const {audioOffsetFrames, localSubtitles: [nodes, , workflows, groups]} = useCurrentSegment();
  const dashboard = spokenFocus(frame, Math.max(audioOffsetFrames, nodes.startFrame), workflows.startFrame - 8);
  const market = spokenFocus(frame, workflows.startFrame, groups.endFrame);
  const width = 786;
  const height = 12 + (width - 12) * 2000 / 2880;
  return (
    <Scene style={{alignItems: 'center', gap: 20}}>
      <div style={grid(`repeat(2, ${width}px)`, 48)}>
        <div style={{position: 'relative', borderRadius: 26, ...frameFocus(dashboard)}}>
          <RealImageFrame src={images.dashboardZh} alt="LangBot 中文控制台与知识库入口"
            height={height} objectFit="fill" />
          <StickerTag variant="ink" fontSize={21} rotateDeg={-2}
            style={{position: 'absolute', left: 22, top: -20}}>控制台 · 知识库</StickerTag>
        </div>
        <div style={{position: 'relative', borderRadius: 26, ...frameFocus(market)}}>
          <RealImageFrame src={images.market} alt="LangBot 扩展市场中的 LangRAG 和 Dify Agent"
            height={height} objectFit="fill" dimOpacity={0.18}
            spotlights={[{from: workflows.startFrame, to: groups.endFrame - 1,
              box: difyBox, label: '直接接入 Dify / n8n', labelPlacement: 'top'}]} />
          <StickerTag variant="ink" fontSize={21} rotateDeg={2}
            style={{position: 'absolute', right: 22, top: -20}}>扩展市场 · 477 个扩展</StickerTag>
        </div>
      </div>
      <div style={{...row, gap: 14, justifyContent: 'center'}}>
        {integrations.map((name, i) => {
          const named = i < 2 && market > 0.45;
          return (
            <StickerTag key={name} variant={named ? 'accent' : 'paper'} rotateDeg={0}
              fontSize={22} style={{borderRadius: 999}}>{name}</StickerTag>
          );
        })}
      </div>
    </Scene>
  );
};

const address = 'http://localhost:5300';

export const LangBotStart = () => {
  const frame = useCurrentFrame();
  const {audioOffsetFrames, localSubtitles: [install, open, cloud, qr]} = useCurrentSegment();
  const start = Math.max(audioOffsetFrames, install.startFrame);
  const terminalFocus = spokenFocus(frame, start, cloud.startFrame - 8);
  const siteFocus = spokenFocus(frame, cloud.startFrame, qr.endFrame);
  const typed = project.install.slice(0, Math.floor(project.install.length *
    ramp(frame, start, install.endFrame - start - 5)));
  const response = ease(frame, open.startFrame, 10);
  const tag = ease(frame, cloud.startFrame, 12);
  return (
    <Scene style={{padding: '0 25px'}}>
      <div style={{...grid('minmax(0, 1fr) 854px', 42), alignItems: 'center'}}>
        <Panel variant="ink" style={{...frameFocus(terminalFocus), overflow: 'hidden',
          boxShadow: '0 8px 0 ' + alpha(COLORS.ink, 0.25)}}>
          <WindowBar label="终端 · LangBot 本机安装" onInk right={<TerminalIcon size={25} />} />
          <div style={{padding: '28px 24px', display: 'grid', gap: 22}}>
            <div style={{...mono, fontSize: 22, lineHeight: 1.4, fontWeight: 650, minHeight: 35, whiteSpace: 'nowrap'}}>
              <span style={{color: COLORS.accent, marginRight: 10}}>$</span>{typed}
              {typed.length < project.install.length && frame >= start && <span style={{color: COLORS.accent}}>▎</span>}
            </div>
            <div style={{...row, ...mono, gap: 12, fontSize: 24, fontWeight: 720, opacity: response,
              borderTop: '1px solid ' + alpha(COLORS.paper, 0.2), paddingTop: 20}}>
              <CheckIcon size={25} color={COLORS.accent} />{address}
            </div>
          </div>
        </Panel>
        <div style={{position: 'relative', borderRadius: 26, ...frameFocus(siteFocus)}}>
          <RealImageFrame src={images.site} alt="LangBot 官网：让 AI 在对话里干活"
            height={12 + 842 * 2000 / 2880} objectFit="fill" />
          <StickerTag fontSize={23} rotateDeg={2} style={{position: 'absolute', top: -19, right: 20,
            opacity: tag, scale: 0.9 + tag * 0.1}}>云端版支持 QQ 等扫码接入</StickerTag>
        </div>
      </div>
    </Scene>
  );
};
