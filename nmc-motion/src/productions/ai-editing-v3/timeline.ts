import { VIDEO } from '../../lib/video';
import captions from '../feishu-ai-editing/captions.json';

export const RECORDING_FRAMES = 3803;
export const cueFrame = (index: number) => Math.round(captions[index].startMs * VIDEO.fps / 1000);

// The picture and effects use the storyboard wording. These subtitle edits follow
// spoken variants confirmed against the source audio and its embedded captions.
export const spokenWording = {
  0: '拍口播视频，最耗时的往往不是录',
  6: '它可以自动删除停顿和重复',
  15: '或者夹杂嗯、啊这些语气词',
  19: '用 AI 粗剪',
  20: '它会把语音转成文字',
  28: '帮你删除说卡壳的',
  32: '重说一遍就可以',
  39: '屏幕自动弹出高亮卡',
  40: '方便观众抓住重点',
  48: '现在 AI 根据文稿就能自动配成',
  54: '只能听声音',
  56: '这种段落，可以让 AI 直接',
  71: '从粗剪、加动效，到讲解动画',
  75: '我们就能把更多的精力',
} as const;

// Each row starts on the first caption of that row in revision 10.
const rows = [
  [0, '开场 · 剪辑最耗时'],
  [2, '开场 · 工作交给 AI'],
  [6, '开场 · 三项工作'],
  [9, '开场 · 剪辑顺序'],
  [12, '粗剪 · 原始素材时间轴'],
  [17, '粗剪 · 从手切到文稿映射'],
  [22, '粗剪 · 删除冗余和择优'],
  [30, '粗剪 · 节奏更紧凑'],
  [33, '动效 · 检测纯口播'],
  [38, '动效 · 三类实演'],
  [47, '动效 · 告别手动'],
  [50, '讲解动画 · 抽象内容'],
  [52, '讲解动画 · 从混乱到清晰'],
  [58, '讲解动画 · 流程、对比和比喻'],
  [68, '讲解动画 · 穿插效果'],
  [71, '收尾 · 拼合三项工作'],
  [74, '收尾 · 把精力留给创作'],
] as const;

export const shots = rows.map(([cue, title], index) => {
  const from = index === 0 ? 0 : cueFrame(cue);
  const until = index === rows.length - 1 ? RECORDING_FRAMES : cueFrame(rows[index + 1][0]);
  return { name: `${index + 1} · ${title}`, from, durationInFrames: until - from };
});

export type PresenterPosition = 'full' | 'sticker' | 'rough' | 'monitor';

function flight(row: number, start: PresenterPosition, end: PresenterPosition) {
  return { from: shots[row - 1].from, duration: 18, lead: start === 'sticker' ? 8 : 0, start, end };
}

export const presenterTransitions = {
  toOrder: flight(4, 'sticker', 'full'),
  toRough: flight(5, 'full', 'rough'),
  toResult: flight(8, 'sticker', 'full'),
  toMotion: flight(9, 'full', 'monitor'),
  toAbstract: flight(12, 'sticker', 'full'),
  toBenefits: flight(15, 'sticker', 'full'),
};
