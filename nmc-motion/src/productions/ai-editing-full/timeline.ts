import {
  computeDeckSchedule,
  type ShotTransition,
} from '../../lib/TransitionDeck';
import { VIDEO } from '../../theme';
import { workloadHandoverDefaults } from '../../templates/workload-handover/schema';
import { totalFrames as workloadHandoverFrames } from '../../templates/workload-handover/timeline';
import { parallelKeycapDockSchema } from '../../templates/parallel-keycap-dock/schema';
import { totalFrames as parallelKeycapDockFrames } from '../../templates/parallel-keycap-dock/timeline';
import { timelineCutPainDefaults } from '../../templates/timeline-cut-pain/schema';
import { totalFrames as timelineCutPainFrames } from '../../templates/timeline-cut-pain/timeline';
import { mappedCutDemoDefaults } from '../../templates/mapped-cut-demo/schema';
import { totalFrames as mappedCutDemoFrames } from '../../templates/mapped-cut-demo/timeline';
import { chaosToClarityDefaults } from '../../templates/chaos-to-clarity/schema';
import { totalFrames as chaosToClarityFrames } from '../../templates/chaos-to-clarity/timeline';
import { stepFlowSchema } from '../../templates/step-flow/schema';
import { totalFrames as stepFlowFrames } from '../../templates/step-flow/timeline';
import { comparisonSchema } from '../../templates/comparison/schema';
import { totalFrames as comparisonFrames } from '../../templates/comparison/timeline';
import { parallelFanDeckSchema } from '../../templates/parallel-fan-deck/schema';
import { totalFrames as parallelFanDeckFrames } from '../../templates/parallel-fan-deck/timeline';
import { partToWholeSchema } from '../../templates/part-to-whole/schema';
import { totalFrames as partToWholeFrames } from '../../templates/part-to-whole/timeline';
import { coreThesisSchema } from '../../templates/core-thesis/schema';
import { totalFrames as coreThesisFrames } from '../../templates/core-thesis/timeline';

const labels = (titles: string[]) => titles.map((title) => ({ title }));
export const graphics = {
  workloadHandover: { ...workloadHandoverDefaults, holdFrames: 14 },
  parallelKeycapDock: parallelKeycapDockSchema.parse({
    headline: 'AI 接手的\n四项工作',
    items: labels(['删停顿重复', '加文字动效', '生成讲解动画', '打造吸睛开头']),
  }),
  timelineCutPain: { ...timelineCutPainDefaults, holdFrames: 14 },
  mappedCutDemo: { ...mappedCutDemoDefaults, holdFrames: 14 },
  chaosToClarity: { ...chaosToClarityDefaults, holdFrames: 14 },
  stepFlow: stepFlowSchema.parse({
    headline: '从原片\n到成片',
    steps: labels(['原始素材', 'AI粗剪', '自动动效', '讲解成片']),
  }),
  comparison: comparisonSchema.parse({
    headline: '同一段内容\n两种讲法',
    leftTitle: '纯口播干讲',
    rightTitle: '穿插讲解动画',
    pairs: [
      { left: '口述步骤', right: '节点点亮' },
      { left: '听觉记忆', right: '分屏对照' },
      { left: '抽象概念', right: '具象演示' },
    ],
  }),
  parallelFanDeck: parallelFanDeckSchema.parse({
    headline: '开头几秒\n先给看点',
    items: labels(['结论前置', '高亮字效', '卡点转场', '多风格片头']),
  }),
  partToWhole: partToWholeSchema.parse({
    whole: 'AI 接手大部分后期',
    parts: labels(['智能粗剪', '口播动效', '讲解动画', '吸睛开头']).map(
      (part) => ({ ...part, weight: 1 }),
    ),
  }),
  coreThesis: coreThesisSchema.parse({
    thesis: '把精力留给创作',
    pillars: labels(['打磨选题', '深耕内容', '专注表达']),
  }),
};

const chapterTitles = [
  '片头',
  'AI 接手后期',
  '自动剪掉停顿和重复',
  '给口播加上丰富动效',
  '生成形象的讲解动画',
  '打造吸睛开头',
  '把精力留给创作',
];
type Cue = [offset: number, text: string];
function shot(chapterIndex: number, durationInFrames: number, ...cues: Cue[]) {
  return {
    chapterIndex,
    chapterTitle: chapterTitles[chapterIndex],
    durationInFrames,
    subtitles: cues.map(([offset, text], i) => ({
      offset,
      text,
      duration: (cues[i + 1]?.[0] ?? durationInFrames) - offset,
    })),
  };
}
const edit = [
  shot(0, 120, [0, '用 AI 剪辑视频：一人做出团队级后期质感']),
  shot(1, 105, [0, '拍口播视频，最耗时间的往往不是录，而是后期剪辑。']),
  shot(
    1,
    workloadHandoverFrames(graphics.workloadHandover),
    [0, '录完半小时素材，光是删废话、加动效、做包装，经常要花好几个小时。'],
    [152, '现在这些活，大部分都可以交给 AI 来做。'],
  ),
  shot(
    1,
    parallelKeycapDockFrames(graphics.parallelKeycapDock),
    [
      0,
      '它可以自动删掉停顿和重复，加文字和数字动效，生成讲解动画，还能做吸睛开头。',
    ],
    [133, '下面我按剪一条视频的顺序，从原始素材开始，一步步看 AI 是怎么做的。'],
  ),
  shot(2, 96, [0, '第一步是粗剪，把素材里没用的地方删掉。']),
  shot(
    2,
    timelineCutPainFrames(graphics.timelineCutPain),
    [
      0,
      '录口播时，卡壳停顿、说错重录，或者夹杂「嗯、啊」这些语气词，都很常见。',
    ],
    [119, '以前只能看着时间轴从头听到尾，一点一点手动切。'],
  ),
  shot(
    2,
    mappedCutDemoFrames(graphics.mappedCutDemo),
    [0, '用 AI 粗剪，它会先把语音转成文字，并和画面一一对应。'],
    [78, '空白停顿、多余的语气词，AI 会自动标出来，一键就能删掉。'],
    [
      147,
      '同一句话录了多遍，它也能识别出来，帮你删掉说卡壳的，只留最顺的那一遍。',
    ],
  ),
  shot(2, 105, [
    0,
    '粗剪完，节奏就紧凑多了，拍的时候也不用怕说错，重说一遍就行。',
  ]),
  shot(
    3,
    135,
    [0, '废话剪干净后，接下来要解决画面太单调的问题。'],
    [
      50,
      '如果全程只有一个人对着镜头讲，观众很容易看累，可以让 AI 加上各种动效。',
    ],
  ),
  shot(
    3,
    310,
    [0, '说到重点词句时，屏幕自动弹出高亮字卡，方便观众抓重点。'],
    [
      100,
      '提到具体数字或数据，AI 会做成跳动增长的大字或者进度条，看着更直观。',
    ],
    [200, '讲到分点内容或切换话题，旁边自动加清单和章节标题，省了很多时间。'],
  ),
  shot(4, 96, [0, '有些内容比较抽象，光靠口播加字卡，还是不太好讲明白。']),
  shot(
    4,
    chaosToClarityFrames(graphics.chaosToClarity),
    [0, '比如讲一个复杂流程、底层原理，或者做方案对比，只听声音很容易绕晕。'],
    [90, '这种段落，可以直接让 AI 生成一段形象的讲解动画。'],
  ),
  shot(4, stepFlowFrames(graphics.stepFlow), [
    0,
    '讲流程时，AI 可以做成动态流程图，讲到哪一步，对应的节点就亮起来。',
  ]),
  shot(
    4,
    comparisonFrames(graphics.comparison),
    [0, '做对比时，可以生成左右分屏动画，把差距直接画出来。'],
    [83, '讲专业概念打比方也能画成小动画，既讲清内容，画面也更有变化。'],
  ),
  shot(
    5,
    parallelFanDeckFrames(graphics.parallelFanDeck),
    [0, '主体剪完后，最关键的是前几秒开头，太闷大家直接就划走了。'],
    [
      79,
      '把看点前置，加上字效、卡点转场和开场动画，用 AI 几分钟就能试好几个风格。',
    ],
  ),
  shot(6, partToWholeFrames(graphics.partToWhole), [
    0,
    '从粗剪、加动效，到做讲解动画和开头，AI 已经能接手后期大部分重复耗时的工作。',
  ]),
  shot(6, coreThesisFrames(graphics.coreThesis), [
    0,
    '把这些交给 AI，我们就能把更多精力放在选题、内容和表达上。',
  ]),
  shot(6, 140, [
    0,
    '你剪视频最需要其中哪个功能，欢迎在评论区聊聊，想看具体实操也可以告诉我，下期见。',
  ]),
];
const transitions: ShotTransition[] = [
  { kind: 'panel-retract' },
  { kind: 'card-expand' },
  { kind: 'zoom-into-card', focalPoint: { x: 0.68, y: 0.5 } },
  { kind: 'chapter-shutter' },
  { kind: 'card-expand' },
  { kind: 'push-up' },
  { kind: 'panel-retract' },
  { kind: 'chapter-shutter' },
  { kind: 'none' },
  { kind: 'chapter-shutter' },
  { kind: 'card-expand' },
  { kind: 'zoom-into-card', focalPoint: { x: 0.24, y: 0.52 } },
  { kind: 'whip-left' },
  { kind: 'chapter-shutter' },
  { kind: 'whip-left' },
  { kind: 'push-up' },
  { kind: 'panel-retract' },
];
const deck = edit.map((entry, i) => ({
  ...entry,
  transitionOut: transitions[i],
}));
const { startFrames, totalFrames } = computeDeckSchedule(deck);
export const FULL_VIDEO_FRAMES = totalFrames;
export const SHOTS = deck.map((entry, index) => {
  const startFrame = startFrames[index];
  const previousEnd = index
    ? startFrames[index - 1] + deck[index - 1].durationInFrames
    : 0;
  const cutFrame = Math.ceil((startFrame + previousEnd) / 2);
  return { ...entry, index, startFrame, cutFrame };
});
export const SUBTITLES = SHOTS.flatMap((shot, i) => {
  const nextCut = SHOTS[i + 1]?.cutFrame ?? totalFrames;
  return shot.subtitles.flatMap(({ offset, duration, text }) => {
    const from = Math.max(shot.cutFrame, shot.startFrame + offset);
    const end = Math.min(nextCut, shot.startFrame + offset + duration);
    return end > from ? [{ from, durationInFrames: end - from, text }] : [];
  });
});
export const CHAPTERS = chapterTitles.map((chapterTitle, chapterIndex) => {
  const startFrame = SHOTS.find(
    (s) => s.chapterIndex === chapterIndex,
  )!.cutFrame;
  const endFrame =
    SHOTS.find((s) => s.chapterIndex === chapterIndex + 1)?.cutFrame ??
    totalFrames;
  return {
    chapterIndex,
    chapterTitle,
    startFrame,
    endFrame,
    startSeconds: startFrame / VIDEO.fps,
    endSeconds: endFrame / VIDEO.fps,
  };
});
