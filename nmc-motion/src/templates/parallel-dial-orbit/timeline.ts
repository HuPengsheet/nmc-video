import type { ParallelDialOrbitProps } from './schema';

export const buildTimeline = (count: number) => {
  const interval = (142 + (count - 4) * 4) / count;
  const turns = Array.from({ length: count }, (_, i) => 34 + Math.round((i + 1) * interval));
  const returnAt = turns[count - 1];
  return { turns, returnAt, duration: returnAt + 54 };
};

export const totalFrames = (props: ParallelDialOrbitProps) =>
  buildTimeline(props.items.length).duration;
