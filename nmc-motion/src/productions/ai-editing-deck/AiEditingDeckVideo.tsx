import { Ch3BriefBackdrop, Ch3BriefOverlay } from '../ch3-brief-showcase/Ch3BriefScene';
import { z } from 'zod';
import type { ReactNode } from 'react';
import { AbsoluteFill, Freeze, Html5Audio, interpolate, Sequence, useCurrentFrame } from 'remotion';
import { SharedElementProjection, type SharedRect } from '../../lib/SharedElements';
import { MAGIC_MOVES } from './magicMoves';
import { TransitionDeck } from '../../lib/TransitionDeck';
import { CAPTION_HEIGHT, CaptionBand } from './CaptionBand';
import { ChapterTitleBand } from '../../templates/chapter-title-band/ChapterTitleBand';
import { chapterTitleBandSchema, type ChapterTitleBandProps } from '../../templates/chapter-title-band/schema';
import { OverlayKeywordCard } from '../../templates/overlay-keyword-card/OverlayKeywordCard';
import { overlayKeywordCardSchema, type OverlayKeywordCardProps } from '../../templates/overlay-keyword-card/schema';
import { WorkloadHandover } from '../../templates/workload-handover/WorkloadHandover';
import { workloadHandoverDefaults, workloadHandoverSchema } from '../../templates/workload-handover/schema';
import { buildTimeline as workloadTimeline, totalFrames as workloadFrames } from '../../templates/workload-handover/timeline';
import { ParallelKeycapDock } from '../../templates/parallel-keycap-dock/ParallelKeycapDock';
import { parallelKeycapDockSchema } from '../../templates/parallel-keycap-dock/schema';
import { buildTimeline as keycapTimeline, totalFrames as keycapFrames } from '../../templates/parallel-keycap-dock/timeline';
import { TimelineCutPain } from '../../templates/timeline-cut-pain/TimelineCutPain';
import { timelineCutPainSchema } from '../../templates/timeline-cut-pain/schema';
import { buildTimeline as manualTimeline, totalFrames as manualFrames } from '../../templates/timeline-cut-pain/timeline';
import { MappedCutDemo } from '../../templates/mapped-cut-demo/MappedCutDemo';
import { mappedCutDemoSchema } from '../../templates/mapped-cut-demo/schema';
import { beats as mappedBeats, totalFrames as mappedFrames } from '../../templates/mapped-cut-demo/timeline';
import { ChaosToClarity } from '../../templates/chaos-to-clarity/ChaosToClarity';
import { chaosToClaritySchema } from '../../templates/chaos-to-clarity/schema';
import { buildTimeline as clarityTimeline, totalFrames as clarityFrames } from '../../templates/chaos-to-clarity/timeline';
import { StepFlow } from '../../templates/step-flow/StepFlow';
import { stepFlowSchema } from '../../templates/step-flow/schema';
import { totalFrames as flowFrames } from '../../templates/step-flow/timeline';
import { Comparison } from '../../templates/comparison/Comparison';
import { comparisonSchema } from '../../templates/comparison/schema';
import { totalFrames as comparisonFrames } from '../../templates/comparison/timeline';
import { ConceptIntro } from '../../templates/concept-intro/ConceptIntro';
import { conceptIntroSchema } from '../../templates/concept-intro/schema';
import { buildTimeline as conceptTimeline, totalFrames as conceptFrames } from '../../templates/concept-intro/timeline';
import { PartToWhole } from '../../templates/part-to-whole/PartToWhole';
import { partToWholeSchema } from '../../templates/part-to-whole/schema';
import { totalFrames as assemblyFrames } from '../../templates/part-to-whole/timeline';
import { CoreThesis } from '../../templates/core-thesis/CoreThesis';
import { coreThesisSchema } from '../../templates/core-thesis/schema';
import { totalFrames as thesisFrames } from '../../templates/core-thesis/timeline';
import { COLORS } from '../../theme';
import { RECORDING } from './RealTalkingHead';
import { PersistentSpine } from './PersistentSpine';
import { PresenterPiP } from './PresenterPiP';
import { CHAPTER_TITLES, SHOTS } from './timeline';

const labels = (titles: readonly string[]) => titles.map((title) => ({ title }));
const workload = workloadHandoverSchema.parse({ ...workloadHandoverDefaults, holdFrames: 30 });
const keycaps = parallelKeycapDockSchema.parse({
  headline: 'AI 接手的\n三项工作',
  items: labels(['删停顿重复', '加文字动效', '生成讲解动画']),
});
const manual = timelineCutPainSchema.parse({
  totalCostLabel: '手动定位 · 逐段切除',
  issues: [
    { label: '卡壳停顿', detail: '空白片段', kind: 'pause', cutsAdded: 6 },
    { label: '说错重录', detail: '重复片段', kind: 'retake', cutsAdded: 9 },
    { label: '语气词', detail: '多余语气词', kind: 'filler', cutsAdded: 12 },
  ],
});
const mapped = mappedCutDemoSchema.parse({});
const clarity = chaosToClaritySchema.parse({});
const flow = stepFlowSchema.parse({
  headline: '动态流程图\n讲到哪步，亮到哪步',
  steps: labels(['录制素材', '智能粗剪', '添加动效', '导出成片']),
});
const comparison = comparisonSchema.parse({
  headline: '同一段内容\n两种讲法',
  leftTitle: '纯口播',
  rightTitle: '讲解动画',
  pairs: [
    { left: '口述步骤', right: '节点点亮' },
    { left: '听觉记忆', right: '分屏对照' },
    { left: '抽象概念', right: '具象演示' },
  ],
});
const concept = conceptIntroSchema.parse({
  concept: '数据包像快递',
  facets: labels(['打包数据', '贴上地址', '送达重组']),
});
const assembly = partToWholeSchema.parse({
  whole: 'AI 接手大部分后期',
  parts: labels(['智能粗剪', '口播动效', '讲解动画']).map((part) => ({ ...part, weight: 1 })),
});
const thesis = coreThesisSchema.parse({
  thesis: '把精力留给创作',
  pillars: labels(['打磨选题', '深耕内容', '专注表达']),
});

type Shot = (typeof SHOTS)[number];
type Graphic = {
  content: ReactNode | ((age: number) => ReactNode);
  nativeFrames: number;
  landingPose?: number;
  beats?: readonly (readonly [sourceFrame: number, nativeFrame: number])[];
  lift?: number;
  scale?: number;
  offsetX?: number;
  endHold?: number;
  overscan?: boolean;
};

const graphics: Partial<Record<string, Graphic>> = {
  'workload-handover': {
    content: <WorkloadHandover {...workload} />,
    nativeFrames: workloadFrames(workload), landingPose: 10,
    scale: 0.88,
    lift: 96,
    beats: [[287, workloadTimeline(workload.tasks.length).takeover]],
  },
  'keycap-dock': {
    content: <ParallelKeycapDock {...keycaps} />,
    nativeFrames: keycapFrames(keycaps), landingPose: 20,
    beats: [[572, keycapTimeline(keycaps.items.length).outro]],
  },
  'manual-timeline': {
    content: <TimelineCutPain {...manual} />,
    nativeFrames: manualFrames(manual),
    beats: [[982, manualTimeline(manual).stops[2] + 10]],
    lift: 18,
  },
  'mapped-cut': {
    content: <MappedCutDemo {...mapped} handoff />,
    nativeFrames: mappedFrames(mapped), landingPose: 17,
    beats: [[1211, mappedBeats.scan], [1334, mappedBeats.compact]],
    lift: 16,
    scale: 0.84,
    offsetX: -118,
  },
  'chaos-to-clarity': {
    content: <ChaosToClarity {...clarity} />,
    nativeFrames: clarityFrames(clarity),
    scale: 0.87,
    lift: 86,
    beats: [[2846, clarityTimeline(clarity).pulse]],
  },
  'step-flow': { content: (age) => <StepFlow {...flow} handoffAge={age} />, nativeFrames: flowFrames(flow), landingPose: 66 },
  comparison: { content: <Comparison {...comparison} />, nativeFrames: comparisonFrames(comparison), landingPose: 40 },
  'concept-intro': {
    content: <ConceptIntro {...concept} />,
    nativeFrames: conceptFrames(concept), landingPose: 27,
    beats: [[3376, conceptTimeline(concept).cues[1].arrive]],
    lift: 70,
    overscan: true,
  },
  'part-to-whole': { content: <PartToWhole {...assembly} />, nativeFrames: assemblyFrames(assembly) },
  'core-thesis': { content: <CoreThesis {...thesis} />, nativeFrames: thesisFrames(thesis), landingPose: 148, endHold: 36 },
};

function GraphicScene({ graphic, shot }: { graphic: Graphic; shot: Shot }) {
  const localFrame = useCurrentFrame();
  const beats = graphic.beats ?? [];
  const end = shot.nextCut - shot.startFrame - 1 - (graphic.endHold ?? 12);
  const incoming = SHOTS[SHOTS.indexOf(shot) - 1]?.transitionOut;
  const landing = graphic.landingPose === undefined ? 0 : incoming?.durationInFrames ?? 0;
  const frame = interpolate(
    localFrame,
    [landing, ...beats.map(([sourceFrame]) => sourceFrame - shot.startFrame), end],
    [graphic.landingPose ?? 0, ...beats.map(([, nativeFrame]) => nativeFrame), graphic.nativeFrames - 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );
  return (
    <AbsoluteFill style={{ background: COLORS.canvas }}>
      {graphic.overscan && (
        // Fit the template's extended camera rig to this shot's wider viewport.
        <style>{'.ai-editing-deck-graphic-overscan > div { display: contents; }'}</style>
      )}
      <AbsoluteFill
        className={graphic.overscan ? 'ai-editing-deck-graphic-overscan' : undefined}
        style={{
          scale: graphic.scale ?? (graphic.overscan ? 0.77 : 0.92),
          translate: `${graphic.offsetX ?? 0}px -${graphic.lift ?? 22}px`,
        }}
      >
        <Freeze frame={frame}>{typeof graphic.content === 'function' ? graphic.content(localFrame) : graphic.content}</Freeze>
      </AbsoluteFill>
    </AbsoluteFill>
  );
}

function Card(props: Partial<OverlayKeywordCardProps>) {
  return <OverlayKeywordCard {...overlayKeywordCardSchema.parse({ exitAnimation: false, ...props })} />;
}

function Band({ chapter, ...props }: Partial<ChapterTitleBandProps> & { chapter: number }) {
  return <ChapterTitleBand {...chapterTitleBandSchema.parse({
    chapterIndex: chapter,
    totalChapters: CHAPTER_TITLES.length,
    kicker: `CHAPTER ${String(chapter).padStart(2, '0')}`,
    title: CHAPTER_TITLES[chapter - 1],
    exitAnimation: false,
    ...props,
  })} />;
}

function OverlaySequence({ shot, from, until = shot.nextCut, name, children }: {
  shot: Shot; from: number; until?: number; name: string; children: ReactNode;
}) {
  return <Sequence name={name} from={from - shot.startFrame} durationInFrames={until - from + (until === shot.nextCut ? shot.transitionOut?.durationInFrames ?? 0 : 0)}>
    {children}
  </Sequence>;
}

function CameraOverlays({ shot }: { shot: Shot }) {
  switch (shot.id) {
    case 'intro-camera':
      return <><Band chapter={1} /><Card kicker="剪辑痛点" title="耗时在后期" subtitle="粗剪 · 动效 · 包装" /></>;
    case 'rough-cut-camera':
      return <Band chapter={2} mode="lower_third" subtitle="第一步 · 智能粗剪" />;
    case 'rough-cut-result':
      return <OverlaySequence shot={shot} from={shot.startFrame + 10} name="粗剪完成">
        <Card side="left" kicker="粗剪完成" title="节奏更紧凑" subtitle="删去停顿 · 保留最顺的一遍" />
      </OverlaySequence>;
    case 'motion-camera':
      return <Band chapter={3} mode="lower_third" subtitle="字卡 · 数字 · 清单" />;
    case 'explainer-camera':
      return <Band chapter={4} mode="lower_third" title="生成形象的讲解动画" subtitle="流程 · 原理 · 对比" />;
    default:
      throw new Error(`Missing AI editing scene for ${shot.id}`);
  }
}

function CameraScene({ shot }: { shot: Shot }) {
  const frame = useCurrentFrame();
  const age = frame - (shot.nextCut - shot.startFrame);
  const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
  let opacity = 1;
  if (shot.transitionOut?.kind === 'card-expand' && age >= 0) {
    opacity = interpolate(age, [0, shot.transitionOut.durationInFrames! - 2], [1, 0], clamp);
  }
  return <AbsoluteFill style={{ opacity }}><CameraOverlays shot={shot} /></AbsoluteFill>;
}

function endpoint(shot: Shot, localFrame: number, id: string, rect: SharedRect) {
  const graphic = graphics[shot.id];
  return <SharedElementProjection id={id} bounds={rect}>
    <Freeze frame={localFrame}>
      {graphic ? <GraphicScene shot={shot} graphic={graphic} /> : <CameraOverlays shot={shot} />}
    </Freeze>
  </SharedElementProjection>;
}

const deck = SHOTS.map((shot, i) => {
  const graphic = graphics[shot.id];
  return {
    ...shot,
    transitionOut: shot.transitionOut?.kind === 'magic-move' ? {
      ...shot.transitionOut,
      bridges: MAGIC_MOVES[shot.nextCut]?.map((item) => ({
        ...item,
        fromContent: endpoint(shot, shot.nextCut - shot.startFrame - 1, item.fromId, item.from),
        toContent: endpoint(SHOTS[i + 1], shot.transitionOut!.durationInFrames!, item.toId, item.to),
      })),
    } : shot.transitionOut,
    name: `${CHAPTER_TITLES[shot.chapter - 1]} · ${shot.id}`,
    foreground: !graphic && shot.id !== 'ch3-brief',
    overlay: shot.id === 'ch3-brief' ? <Ch3BriefOverlay /> : undefined,
    content: shot.id === 'ch3-brief' ? <Ch3BriefBackdrop /> : graphic ? <GraphicScene graphic={graphic} shot={shot} /> : <CameraScene shot={shot} />,
  };
});

export const aiEditingDeckSchema = z.object({ useRealRecording: z.boolean().default(false) });
export const aiEditingDeckDefaults = { useRealRecording: false };

export function AiEditingDeckVideo({ useRealRecording = false }: z.input<typeof aiEditingDeckSchema>) {
  return (
    <AbsoluteFill style={{ background: COLORS.canvas }}>
      <AbsoluteFill style={{ clipPath: `inset(0 0 ${CAPTION_HEIGHT}px 0)` }}>
        <TransitionDeck shots={deck} carrier={<PresenterPiP useRealRecording={useRealRecording} />} />
      </AbsoluteFill>
      <PersistentSpine />
      <CaptionBand />
      {useRealRecording && <Html5Audio src={RECORDING} volume={1} />}
    </AbsoluteFill>
  );
}
