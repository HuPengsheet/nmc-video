import { DEFAULT_STYLE_ID } from '../styles/types';
import { VIDEO } from '../lib/video';

export { VIDEO };

export type Shot = {
  shotId: string;
  number: number;
  frames: number;
  groupId: string;
  scene: string;
  action: string;
  cueFrame: number;
  text: string;
};

const editOrder = ['transcribe', 'locate', 'remove', 'trim'];
const actionFrames = new Map([
  ['transcribe', 60],
  ['locate', 36],
  ['remove', 36],
  ['trim', 42],
  ['append', 45],
  ['send', 30],
]);
export type Beat = Shot & { start: number; end: number; cue: number; motion: number };
export type Group = { id: string; scene: string; start: number; end: number; beats: Beat[] };

// Absolute, half-open frame ranges. Round shared time boundaries just once.
export function direct(shots: Shot[], style: string = DEFAULT_STYLE_ID) {
  if (style !== DEFAULT_STYLE_ID) throw Error('当前仅支持 ' + DEFAULT_STYLE_ID);
  if (!shots.length) throw Error('缺少分镜');
  const groups: Group[] = [];
  const beats: Beat[] = [];
  const seen = new Set<string>();
  let end = 0;
  for (const shot of shots) {
    const { groupId, scene, action, text, cueFrame, frames, shotId } = shot;
    const fail = (msg: string) => new Error('镜 ' + shot.number + ' · ' + msg);
    if (!shotId || seen.has(shotId)) throw fail('分镜标识缺失或重复');
    seen.add(shotId);
    let group = groups.at(-1);
    if (!group || group.id !== groupId) {
      if (!groupId || groups.some((g) => g.id === groupId)) throw fail('同组镜头必须连续');
      group = { id: groupId, scene, start: end, end, beats: [] };
      groups.push(group);
    }
    if (group.scene !== scene) throw fail('同组不能切换场景');
    if (scene === 'editing') {
      if (action !== editOrder[group.beats.length])
        throw fail('剪辑动作顺序应为 ' + editOrder.join(' → '));
    } else if (scene === 'prompt') {
      if (
        group.beats.at(-1)?.action === 'send' ||
        !(action === 'append' || (action === 'send' && group.beats.length))
      )
        throw fail('先输入，最后可发送');
      if (
        action === 'append' &&
        (!text?.trim() || /[\r\n]/.test(text) || Array.from(text).length > 26 || group.beats.length >= 5)
      )
        throw fail('每组最多输入五行，每行 1–26 字');
    } else throw fail('未知场景 ' + scene);
    const motion = actionFrames.get(action)!;
    if (
      !Number.isSafeInteger(cueFrame) ||
      cueFrame < 0 ||
      !Number.isSafeInteger(frames) ||
      cueFrame + motion >= frames
    )
      throw fail('动作时间不足，至少需要 ' + (cueFrame + motion + 1) + ' 帧');
    const start = end;
    end += frames;
    const beat = { ...shot, start, end, cue: start + cueFrame, motion };
    group.end = end;
    group.beats.push(beat);
    beats.push(beat);
  }
  const cuts = beats.slice(1).map((b, i) => ({
    left: beats[i].number,
    right: b.number,
    frame: b.start,
    start: Math.max(0, b.start - VIDEO.fps * 2),
    end: Math.min(end, b.start + VIDEO.fps * 2),
  }));
  return { groups, beats, cuts, durationInFrames: end };
}

function demo(scene: string, actions: string[], lines: string[] = []): Shot[] {
  return actions.map((action, i) => ({
    scene,
    action,
    groupId: scene,
    number: i + 6,
    shotId: scene + '-' + i,
    frames: i ? 75 : 90,
    cueFrame: 6,
    text: lines[i] ?? '',
  }));
}
export const editingDemo = demo('editing', editOrder);
export const promptDemo = demo(
  'prompt',
  ['append', 'append', 'append', 'append', 'send'],
  [
    '我是产品经理，团队平时在线协作。',
    '请帮我向主管申请每周远程办公两天。',
    '周二、周四远程，工作时间全程在线。',
    '写成正式邮件，三百字以内。',
  ],
);
