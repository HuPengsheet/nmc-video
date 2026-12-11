import { VIDEO } from './engine/video';
import { STYLE_LOCK } from './styles/tactile-canvas/tokens';

export const manifest = {
  id: 'github-weekly-roundup',
  compositionId: 'GithubWeeklyRoundup',
  label: 'GitHub 本周热榜 Top 5',
  video: VIDEO,
  style: STYLE_LOCK,
  projectCount: 5,
  featuredProjectCount: 1,
} as const;
