import type {ParallelKeycapDockProps} from './schema';

export const buildTimeline = (count: number) => {
  const interval = Math.round(34 * Math.sqrt(4 / count));
  const presses = Array.from({length: count}, (_, index) => 30 + index * interval);
  const outro = 30 + count * interval;
  return {presses, outro, duration: outro + 54};
};

export const totalFrames = ({items}: ParallelKeycapDockProps) => buildTimeline(items.length).duration;
