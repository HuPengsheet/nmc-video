import { WorkloadHandover } from '../../templates/workload-handover/WorkloadHandover';
import { ParallelKeycapDock } from '../../templates/parallel-keycap-dock/ParallelKeycapDock';
import { TimelineCutPain } from '../../templates/timeline-cut-pain/TimelineCutPain';
import { MappedCutDemo } from '../../templates/mapped-cut-demo/MappedCutDemo';
import { ChaosToClarity } from '../../templates/chaos-to-clarity/ChaosToClarity';
import { StepFlow } from '../../templates/step-flow/StepFlow';
import { Comparison } from '../../templates/comparison/Comparison';
import { ParallelFanDeck } from '../../templates/parallel-fan-deck/ParallelFanDeck';
import { PartToWhole } from '../../templates/part-to-whole/PartToWhole';
import { CoreThesis } from '../../templates/core-thesis/CoreThesis';
import { ChapterTitleBand } from '../../templates/chapter-title-band/ChapterTitleBand';
import { OverlayKeywordCard } from '../../templates/overlay-keyword-card/OverlayKeywordCard';
import { AbsoluteFill, Sequence } from 'remotion';
import {
  overlayKeywordCardDefaults,
  type OverlayKeywordCardProps,
} from '../../templates/overlay-keyword-card/schema';
import {
  chapterTitleBandDefaults,
  type ChapterTitleBandProps,
} from '../../templates/chapter-title-band/schema';
import { COLORS } from '../../theme';
import { OpeningHook } from './OpeningHook';
import { TalkingHeadFrame } from './TalkingHeadFrame';
import { SubtitleBar } from './SubtitleBar';
import { graphics, SHOTS, SUBTITLES } from './timeline';

import { TransitionDeck } from '../../lib/TransitionDeck';

type Shot = (typeof SHOTS)[number];
const graphicsByShot = {
  2: <WorkloadHandover {...graphics.workloadHandover} />,
  3: <ParallelKeycapDock {...graphics.parallelKeycapDock} />,
  5: <TimelineCutPain {...graphics.timelineCutPain} />,
  6: <MappedCutDemo {...graphics.mappedCutDemo} />,
  11: <ChaosToClarity {...graphics.chaosToClarity} />,
  12: <StepFlow {...graphics.stepFlow} />,
  13: <Comparison {...graphics.comparison} />,
  14: <ParallelFanDeck {...graphics.parallelFanDeck} />,
  15: <PartToWhole {...graphics.partToWhole} />,
  16: <CoreThesis {...graphics.coreThesis} />,
};
function Card(props: Partial<OverlayKeywordCardProps>) {
  return (
    <OverlayKeywordCard
      {...overlayKeywordCardDefaults}
      holdFrames={14}
      previewBackdrop={false}
      exitAnimation={false}
      {...props}
    />
  );
}
function Band(props: Partial<ChapterTitleBandProps>) {
  return (
    <ChapterTitleBand
      {...chapterTitleBandDefaults}
      holdFrames={14}
      previewBackdrop={false}
      exitAnimation={false}
      {...props}
    />
  );
}
function Overlays({ index }: { index: number }) {
  switch (index) {
    case 1:
      return (
        <>
          <Band chapterIndex={1} title="口播后期" kicker="导入" />
          <Card
            kicker="剪辑痛点"
            title="耗时在后期"
            subtitle="录制半小时 · 剪辑好几个小时"
          />
        </>
      );
    case 4:
      return (
        <Band
          mode="lower_third"
          chapterIndex={1}
          kicker="CHAPTER 01"
          title="自动剪掉停顿和重复"
          subtitle="语音转文字 · 一键粗剪"
        />
      );
    case 7:
      return (
        <Card
          side="left"
          kicker="粗剪完成"
          title="节奏瞬间紧凑"
          subtitle="说错就重来 · 留下最顺的一遍"
        />
      );
    case 8:
      return (
        <>
          <Band title="给口播加上丰富动效" />
          <Card
            kicker="告别单调"
            title="AI 自动配动效"
            subtitle="重点词句 · 数据 · 清单"
          />
        </>
      );
    case 9:
      return (
        <>
          <Sequence durationInFrames={100}>
            <Card
              kicker="关键词"
              title="抓住重点"
              subtitle="把关键句变成高亮字卡"
            />
          </Sequence>
          <Sequence from={100} durationInFrames={100}>
            <Card
              variant="metric"
              side="left"
              kicker="数据动效"
              title="剪辑效率"
              metricValue={85}
              metricProgress={0.85}
              metricDelta="提效 5×"
            />
          </Sequence>
          <Sequence from={200} durationInFrames={110}>
            <Card
              variant="checklist"
              kicker="分点讲解"
              items={['高亮关键词', '数字动态增长', '清单逐项呈现']}
            />
            <Band title="给口播加上丰富动效" />
          </Sequence>
        </>
      );
    case 10:
      return (
        <Band
          mode="lower_third"
          chapterIndex={3}
          kicker="CHAPTER 03"
          title="生成形象的讲解动画"
          subtitle="流程 · 原理 · 对比"
        />
      );
    case 17:
      return (
        <Band
          mode="cta_card"
          title="你最需要哪个功能？"
          subtitle="想看实操也可以告诉我"
          ctaPrompt="评论区聊聊"
        />
      );
    default:
      throw new Error('Missing A-roll overlay');
  }
}
function Scene({ shot }: { shot: Shot }) {
  const graphic = graphicsByShot[shot.index as keyof typeof graphicsByShot];
  const studio = shot.index !== 0 && !graphic;
  return (
    <AbsoluteFill style={{ background: studio ? COLORS.ink : COLORS.canvas }}>
      {studio ? (
        <TalkingHeadFrame startFrame={shot.startFrame}>
          <Overlays index={shot.index} />
        </TalkingHeadFrame>
      ) : graphic ? (
        <AbsoluteFill style={{ scale: 0.94, translate: '0px -34px' }}>
          {graphic}
        </AbsoluteFill>
      ) : (
        <OpeningHook />
      )}
    </AbsoluteFill>
  );
}
const scenes = SHOTS.map((shot) => ({
  ...shot,
  name: `${shot.index} · ${shot.chapterTitle}`,
  content: <Scene shot={shot} />,
}));
export function AiEditingFullVideo() {
  return (
    <AbsoluteFill>
      <TransitionDeck shots={scenes} />
      {SUBTITLES.map((cue) => (
        <Sequence
          key={cue.from}
          name={cue.text}
          from={cue.from}
          durationInFrames={cue.durationInFrames}
        >
          <SubtitleBar text={cue.text} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
}
