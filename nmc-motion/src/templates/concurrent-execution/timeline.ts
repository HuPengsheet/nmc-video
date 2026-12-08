import type { ConcurrentExecutionProps } from './schema';

export const buildTimeline = ({ lanes }: ConcurrentExecutionProps) => {
  const start = 32;
  const end = start + 28 * lanes.length;
  const shots = [
    {at: 0, focusX: 960, focusY: 540, zoom: 0.97},
    {at: start, focusX: 960, focusY: 540, zoom: 1},
    {at: (start + end) / 2, focusX: 980, focusY: 565, zoom: 1.045},
    {at: end + 14, focusX: 960, focusY: 540, zoom: 1},
  ];
  const progress = [{at: start, value: 0}, {at: end, value: 1, ease: (t: number) => t}];
  return {shots, progress, start, end, travels: [{start, end}], duration: end + 48};
};

export const totalFrames = (props: ConcurrentExecutionProps) => buildTimeline(props).duration;
