import { VIDEO } from './engine/video';
import { STYLE_LOCK } from './styles/technical-diagrams/tokens';
import { defaults } from './schema';
import { timeline, TOTAL_FRAMES } from './timeline';
export const manifest = {
  id: 'tech-explainer',
  zhName: '技术原理可视化',
  label: '技术原理可视化',
  desc: '首帧点题，用同一组样本演示机制、误差和代价。',
  compositionId: 'TechExplainer',
  video: VIDEO,
  style: STYLE_LOCK,
  stylePath: 'styles/technical-diagrams',
  durationInFrames: TOTAL_FRAMES,
  durationSeconds: TOTAL_FRAMES / VIDEO.fps,
  scenes: timeline(defaults.shots).map((s, i) => ({
    id: s.kind,
    order: i + 1,
    label: s.kind === 'hook' ? defaults.hook.topic : s.title,
    frames: s.frames,
    seconds: s.frames / VIDEO.fps,
  })),
} as const;
