import type { ReactNode } from 'react';
import { AbsoluteFill, Freeze, Html5Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { StyleProvider } from '../../styles/context';
import { COLORS } from '../../styles/tactile-canvas/theme';
import { CaptionBand } from '../feishu-ai-editing/CaptionBand';
import { ChapterTitleBand } from '../../templates/chapter-title-band/ChapterTitleBand';
import { chapterTitleBandSchema, type ChapterTitleBandProps } from '../../templates/chapter-title-band/schema';
import { OverlayKeywordCard } from '../../templates/overlay-keyword-card/OverlayKeywordCard';
import { overlayKeywordCardSchema, type OverlayKeywordCardProps } from '../../templates/overlay-keyword-card/schema';
import { WorkloadHandover } from '../../templates/workload-handover/WorkloadHandover';
import { workloadHandoverDefaults } from '../../templates/workload-handover/schema';
import { buildTimeline as workloadTimeline, totalFrames as workloadFrames } from '../../templates/workload-handover/timeline';
import { ParallelKeycapDock } from '../../templates/parallel-keycap-dock/ParallelKeycapDock';
import { buildTimeline as keycapTimeline, totalFrames as keycapFrames } from '../../templates/parallel-keycap-dock/timeline';
import { TimelineCutPain } from '../../templates/timeline-cut-pain/TimelineCutPain';
import { timelineCutPainSchema } from '../../templates/timeline-cut-pain/schema';
import { totalFrames as manualFrames } from '../../templates/timeline-cut-pain/timeline';
import { MappedCutDemo } from '../../templates/mapped-cut-demo/MappedCutDemo';
import { mappedCutDemoSchema } from '../../templates/mapped-cut-demo/schema';
import { beats as mappedBeats, totalFrames as mappedFrames } from '../../templates/mapped-cut-demo/timeline';
import { StateChange } from '../../templates/state-change/StateChange';
import { buildTimeline as stateTimeline, totalFrames as stateFrames } from '../../templates/state-change/timeline';
import { StepFlow } from '../../templates/step-flow/StepFlow';
import { totalFrames as flowFrames } from '../../templates/step-flow/timeline';
import { Comparison } from '../../templates/comparison/Comparison';
import { totalFrames as comparisonFrames } from '../../templates/comparison/timeline';
import { ConceptIntro } from '../../templates/concept-intro/ConceptIntro';
import { totalFrames as conceptFrames } from '../../templates/concept-intro/timeline';
import { PartToWhole } from '../../templates/part-to-whole/PartToWhole';
import { totalFrames as assemblyFrames } from '../../templates/part-to-whole/timeline';
import { CoreThesis } from '../../templates/core-thesis/CoreThesis';
import { totalFrames as thesisFrames } from '../../templates/core-thesis/timeline';
import { PresenterMotionDesk, RoughCutBoard } from './FootageScenes';
import { PresenterTrack, presenterMoveProgress } from './PresenterTrack';
import { MotionShowcaseScene } from './MotionShowcaseScene';
import { ExplainerTransformScene } from './ExplainerTransformScene';
import { comparisonIllustration, parcelEmblems } from './ExplainerIllustrations';
import { cueFrame, presenterTransitions, shots, spokenWording } from './timeline';

const labels = (titles: readonly string[]) => titles.map((title) => ({ title }));
const workload = workloadHandoverDefaults;
const workloadBeats = workloadTimeline(workload.tasks.length);
const keycaps = { headline: 'AI 接手的\n三项工作', items: labels(['删停顿重复', '文字数字动效', '形象讲解动画']) };
const keycapBeats = keycapTimeline(keycaps.items.length);
const manual = timelineCutPainSchema.parse({ totalCostLabel: '手动定位 · 逐段切除' });
const mapped = mappedCutDemoSchema.parse({
  headerTitle: '文稿与时间轴一一对应',
  pairs: [
    {id: 'start', text: '拍口播最耗时的', clipLabel: '原声 1', kind: 'keep', durationLabel: '1.8s'},
    {id: 'filler', text: '嗯……那个', clipLabel: '语气词', kind: 'filler', durationLabel: '0.9s'},
    {id: 'middle', text: '往往是后期剪辑', clipLabel: '原声 2', kind: 'keep', durationLabel: '2.1s'},
    {id: 'pause', text: '空白停顿', clipLabel: '静音', kind: 'pause', durationLabel: '2.4s'},
    {id: 'end', text: '现在交给 AI', clipLabel: '原声 3', kind: 'keep', durationLabel: '1.6s'},
  ],
});
const state = { headline: '告别手动\n自动配好', states: labels(['手动关键帧', 'AI读文稿', '自动配齐']) };
const stateBeats = stateTimeline(state);
const flow = { headline: '动态流程图\n讲到哪步，亮到哪步', steps: labels(['录制素材', '智能粗剪', '添加动效', '导出成片']) };
const compare = {
  headline: '同一个流程，两种呈现', leftTitle: '只听口述', rightTitle: '图解演示',
  pairs: [{ left: '记住顺序', right: '看到顺序' }, { left: '在脑中连线', right: '节点串联' }, { left: '回听找重点', right: '亮起当前步' }],
};
const concept = { concept: '数据包像快递', facets: labels(['打包数据', '贴上地址', '送达重组']) };
const assembly = { whole: 'AI 接手大部分后期', parts: labels(['智能粗剪', '口播动效', '讲解动画']).map((part) => ({ ...part, weight: 1 })) };
const thesis = { thesis: '把精力留给创作', pillars: labels(['打磨选题', '深耕内容', '专注表达']) };

type Beat = readonly [localFrame: number, templateFrame: number];
const at = (cue: number, start: number, templateFrame: number): Beat => [cueFrame(cue) - start, templateFrame];
const options = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

function Graphic({ children, duration, nativeFrames, first = 0, hold = 24, beats = [], scale = 0.9, lift = 36, overscan = false, breathe = false }: {
  children: ReactNode; duration: number; nativeFrames: number; first?: number; hold?: number; beats?: readonly Beat[];
  scale?: number; lift?: number; overscan?: boolean; breathe?: boolean;
}) {
  const localFrame = useCurrentFrame();
  const end = duration - 1 - hold;
  const frame = interpolate(localFrame, [0, ...beats.map(([source]) => source), end],
    [first, ...beats.map(([, native]) => native), nativeFrames - 1], options);
  const settle = breathe ? Math.max(0, localFrame - end) : 0;
  return <AbsoluteFill style={{ background: COLORS.canvas }}>
    {overscan && <style>{'.v3-concept-overscan > div { display: contents; }'}</style>}
    <AbsoluteFill className={overscan ? 'v3-concept-overscan' : undefined} style={{
      scale: scale + (breathe ? 0.005 * Math.sin(settle / 10) : 0), translate: `0 -${lift}px`,
    }}>
      <Freeze frame={frame}>{children}</Freeze>
    </AbsoluteFill>
  </AbsoluteFill>;
}

function Chapter({ index, ...props }: Partial<ChapterTitleBandProps> & { index: number }) {
  return <ChapterTitleBand {...chapterTitleBandSchema.parse({
    chapterIndex: index, totalChapters: 5, kicker: `CHAPTER 0${index}`, showCornerKicker: true, exitAnimation: false, ...props,
  })} />;
}

function Keyword(props: Partial<OverlayKeywordCardProps>) {
  return <OverlayKeywordCard {...overlayKeywordCardSchema.parse({ exitAnimation: false, ...props })} />;
}

function Retreat({ cut, children }: { cut: number; children: ReactNode }) {
  const progress = presenterMoveProgress(useCurrentFrame(), cut + 2, cut + 16);
  return <AbsoluteFill style={{ opacity: 1 - progress, scale: 1 - 0.035 * progress, translate: `0 ${-14 * progress}px` }}>
    {children}
  </AbsoluteFill>;
}

function ClearRail({ until, side, children }: { until: number; side: 'left' | 'right'; children: ReactNode }) {
  const progress = presenterMoveProgress(useCurrentFrame(), until - 13, until - 1);
  return <AbsoluteFill style={{ opacity: 1 - progress, translate: `${(side === 'left' ? -20 : 20) * progress}px 0` }}>
    {children}
  </AbsoluteFill>;
}

const [intro, work, dock, order, rough, manualAndMap, aiCut, result, motion, motionExamples, automation,
  abstract, clarityShot, explain, benefits, recap, close] = shots;
const mapFrom = cueFrame(19);
const comparisonFrom = cueFrame(62);
const conceptFrom = cueFrame(65);
const { toOrder, toResult, toAbstract, toBenefits } = presenterTransitions;

export function AiEditingV3() {
  return <StyleProvider style="tactile-canvas">
    <AbsoluteFill style={{ background: COLORS.canvas }}>
      <Sequence {...work}>
        <Graphic duration={work.durationInFrames} nativeFrames={workloadFrames(workload)} first={13} hold={18} lift={73} scale={0.87}
          beats={[at(3, work.from, workloadBeats.burst[0]), at(4, work.from, workloadBeats.warning), at(5, work.from, workloadBeats.takeover)]}>
          <WorkloadHandover {...workload} cleanLabels />
        </Graphic>
      </Sequence>
      <Sequence {...dock} durationInFrames={dock.durationInFrames + toOrder.duration}>
        <Retreat cut={dock.durationInFrames}>
          <Graphic duration={dock.durationInFrames} nativeFrames={keycapFrames(keycaps)} first={18} hold={28} lift={42}
            beats={keycapBeats.presses.map((press, index) => at(6 + index, dock.from, press)).slice(1)}>
            <ParallelKeycapDock {...keycaps} />
          </Graphic>
        </Retreat>
      </Sequence>
      <Sequence {...rough}>
        <RoughCutBoard><Chapter index={2} mode="lower_third" title="自动剪掉停顿和重复" subtitle="第一步 · 智能粗剪" /></RoughCutBoard>
      </Sequence>
      <Sequence {...manualAndMap}>
        <Sequence durationInFrames={mapFrom - manualAndMap.from} name="手动找切点">
          <Graphic duration={mapFrom - manualAndMap.from} nativeFrames={manualFrames(manual)} first={13} hold={8} scale={0.9}>
            <TimelineCutPain {...manual} thumbnail={staticFile('ai-editing-v3/timeline-thumbnail.jpg')} />
          </Graphic>
        </Sequence>
        <Sequence from={mapFrom - manualAndMap.from} name="语音文稿映射">
          <Graphic duration={aiCut.from - mapFrom} nativeFrames={mappedBeats.scan - 2} first={17} hold={6} scale={0.9}>
            <MappedCutDemo {...mapped} handoff showMappingFirst />
          </Graphic>
        </Sequence>
      </Sequence>
      <Sequence {...aiCut} durationInFrames={aiCut.durationInFrames + toResult.duration}>
        <Retreat cut={aiCut.durationInFrames}>
          <Graphic duration={aiCut.durationInFrames} nativeFrames={mappedFrames(mapped)} first={mappedBeats.scan - 1} hold={10} scale={0.9}
            beats={[at(25, aiCut.from, mappedBeats.cut), at(26, aiCut.from, mappedBeats.compact), at(29, aiCut.from, mappedBeats.select)]}>
            <MappedCutDemo {...mapped} headerTitle="标红、一键删除、择优保留" handoff showMappingFirst />
          </Graphic>
        </Retreat>
      </Sequence>
      <Sequence {...motion}>
        <PresenterMotionDesk chapter={<Chapter index={3} title="给口播加上动效" />} />
      </Sequence>
      <Sequence {...motionExamples}><MotionShowcaseScene /></Sequence>
      <Sequence {...automation} durationInFrames={automation.durationInFrames + toAbstract.duration}>
        <Retreat cut={automation.durationInFrames}>
          <Graphic duration={automation.durationInFrames} nativeFrames={stateFrames(state)} first={16} hold={20} scale={0.92}
            beats={[at(48, automation.from, stateBeats.cues[1].arrive), at(49, automation.from, stateBeats.cues[2].arrive)]}>
            <StateChange {...state} liveLabel="处理中" />
          </Graphic>
        </Retreat>
      </Sequence>
      <Sequence {...clarityShot}>
        <ExplainerTransformScene />
      </Sequence>
      <Sequence {...explain} durationInFrames={explain.durationInFrames + toBenefits.duration}>
        <Sequence durationInFrames={comparisonFrom - explain.from} name="动态流程图">
          <Graphic duration={comparisonFrom - explain.from} nativeFrames={flowFrames(flow)} first={33} hold={22}
            beats={[at(59, explain.from, 64), at(61, explain.from, 108)]}>
            <StepFlow {...flow} cleanLabels />
          </Graphic>
        </Sequence>
        <Sequence from={comparisonFrom - explain.from} durationInFrames={conceptFrom - comparisonFrom} name="左右分屏">
          <Graphic duration={conceptFrom - comparisonFrom} nativeFrames={comparisonFrames(compare)} first={21} hold={24}>
            <Comparison {...compare} illustration={comparisonIllustration} />
          </Graphic>
        </Sequence>
        <Sequence from={conceptFrom - explain.from} name="专业概念比喻">
          <Retreat cut={benefits.from - conceptFrom}>
            <Graphic duration={benefits.from - conceptFrom} nativeFrames={conceptFrames(concept)} first={18} hold={20} scale={0.79} lift={61} overscan>
              <ConceptIntro {...concept} cleanLabels facetEmblems={parcelEmblems} />
            </Graphic>
          </Retreat>
        </Sequence>
      </Sequence>
      <Sequence {...recap}>
        <Graphic duration={recap.durationInFrames} nativeFrames={assemblyFrames(assembly)} first={10} hold={26} scale={0.9}>
          <PartToWhole {...assembly} trayVariant="ink" />
        </Graphic>
      </Sequence>
      <Sequence {...close}>
        <Graphic duration={close.durationInFrames} nativeFrames={thesisFrames(thesis)} first={10} hold={30} scale={0.84} lift={44} breathe>
          <CoreThesis {...thesis} />
        </Graphic>
      </Sequence>
      <PresenterTrack />
      <Sequence {...intro}>
        <Chapter index={1} title="开场" />
        <Sequence from={cueFrame(1)} name="后期剪辑"><Keyword kicker="后期剪辑" title="耗时在后期" subtitle="粗剪 · 动效 · 包装" /></Sequence>
      </Sequence>
      <Sequence {...order}>
        <ClearRail until={order.durationInFrames} side="right">
          <Sequence from={toOrder.duration} name="全片剪辑顺序">
            <Keyword variant="checklist" kicker="全片剪辑顺序" items={['01 原始素材粗剪', '02 口播加动效', '03 生成讲解动画']} />
          </Sequence>
        </ClearRail>
      </Sequence>
      <Sequence {...result}>
        <ClearRail until={result.durationInFrames} side="left">
          <Sequence from={toResult.duration} name="节奏更紧凑">
            <Keyword side="left" kicker="粗剪完成" title="节奏更紧凑" subtitle="不怕说错 · 重说一遍就行" />
          </Sequence>
        </ClearRail>
      </Sequence>
      <Sequence {...abstract}>
        <Sequence from={toAbstract.duration} name="讲解动画章标">
          <Chapter index={4} mode="lower_third" title="让 AI 生成形象的讲解动画" subtitle="流程 · 原理 · 对比" />
        </Sequence>
        <Sequence from={cueFrame(51) - abstract.from} name="抽象内容提示">
          <Keyword kicker="抽象内容" title="字卡不够用" subtitle="" />
        </Sequence>
      </Sequence>
      <Sequence {...benefits}>
        <Sequence from={toBenefits.duration} name="穿插讲解动画">
          <Keyword side="left" variant="checklist" kicker="穿插讲解动画" items={['内容讲清楚', '画面有变化']} />
        </Sequence>
      </Sequence>
      <CaptionBand wording={spokenWording} />
      <Html5Audio src={staticFile('ai-editing-v3/recording.mp4')} />
    </AbsoluteFill>
  </StyleProvider>;
}
