import { VIDEO } from './engine/video';
import { STYLE_LOCK } from './styles/tactile-canvas/tokens';

export const manifest = {
  id: 'github-weekly-roundup',
  zhName: 'GitHub 本周热榜横屏合集',
  compositionId: 'GithubWeeklyRoundup',
  label: 'GitHub 本周热榜',
  desc: '横屏开源热榜合集通用模板：支持任意项目数与镜数，不限制总时长与单镜时长，支持无声试排与音频驱动。',
  video: VIDEO,
  style: STYLE_LOCK,
  stylePath: 'styles/tactile-canvas',
} as const;
