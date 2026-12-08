import { computeDeckSchedule, type ShotTransition } from '../../lib/TransitionDeck';

export const FEISHU_VIDEO_FRAMES = 3803;
export const CHAPTER_TITLES = [
  '开场',
  '自动剪掉停顿和重复',
  '给口播加上丰富动效',
  '让 AI 生成形象的讲解动画',
  '收尾',
] as const;

// Source frames are absolute throughout the edit. A transition extends the outgoing
// shot over the incoming one without moving the incoming source or its voice.
function shot(id: string, chapter: number, startFrame: number, transitionOut?: ShotTransition) {
  return { id, chapter, startFrame, transitionOut };
}

const edit = [
  shot('intro-camera', 1, 0, { kind: 'magic-move', durationInFrames: 16, backdrop: 'crossfade' }),
  shot('workload-handover', 1, 123, { kind: 'magic-move', durationInFrames: 18, backdrop: 'shared-canvas' }),
  shot('keycap-dock', 1, 374, { kind: 'chapter-shutter', durationInFrames: 12 }),
  shot('rough-cut-camera', 2, 744, { kind: 'card-expand', durationInFrames: 12 }),
  shot('manual-timeline', 2, 833, { kind: 'magic-move', durationInFrames: 18, backdrop: 'shared-canvas' }),
  shot('mapped-cut', 2, 1094, { kind: 'panel-retract', durationInFrames: 12 }),
  shot('rough-cut-result', 2, 1496, { kind: 'chapter-shutter', durationInFrames: 12 }),
  shot('motion-camera', 3, 1644, { kind: 'magic-move', durationInFrames: 18, backdrop: 'crossfade' }),
  shot('ch3-brief', 3, 1682, { kind: 'chapter-shutter', durationInFrames: 12 }),
  shot('explainer-camera', 4, 2570, { kind: 'card-expand', durationInFrames: 12 }),
  shot('chaos-to-clarity', 4, 2695, { kind: 'magic-move', durationInFrames: 18, backdrop: 'shared-canvas' }),
  shot('step-flow', 4, 2949, { kind: 'magic-move', durationInFrames: 16, backdrop: 'shared-canvas' }),
  shot('comparison', 4, 3096, { kind: 'magic-move', durationInFrames: 16, backdrop: 'shared-canvas' }),
  shot('concept-intro', 4, 3223, { kind: 'chapter-shutter', durationInFrames: 12 }),
  shot('part-to-whole', 5, 3519, { kind: 'magic-move', durationInFrames: 18, backdrop: 'shared-canvas' }),
  shot('core-thesis', 5, 3671),
];

export const SHOTS = edit.map((entry, index) => {
  const nextCut = edit[index + 1]?.startFrame ?? FEISHU_VIDEO_FRAMES;
  return {
    ...entry,
    nextCut,
    durationInFrames: nextCut - entry.startFrame + (entry.transitionOut?.durationInFrames ?? 0),
  };
});

export const CHAPTERS = ['开场', '粗剪', '动效', '讲解动画', '收尾'].map((label, index) => ({
  label,
  start: SHOTS.find(({ chapter }) => chapter === index + 1)!.startFrame,
}));

const schedule = computeDeckSchedule(SHOTS);
if (schedule.totalFrames !== FEISHU_VIDEO_FRAMES ||
    SHOTS.some(({ startFrame }, index) => startFrame !== schedule.startFrames[index])) {
  throw new Error('Feishu deck must match the 3,803-frame recording.');
}
