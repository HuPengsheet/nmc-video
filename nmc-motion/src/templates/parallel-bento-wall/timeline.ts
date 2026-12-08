import type {ParallelBentoWallProps} from './schema';

export const buildTimeline = (count: number) => {
  const dwell = Math.round(116 / count) + 8;
  const starts = Array.from({length: count}, (_, i) => 14 + i * dwell);
  const reveal = 14 + count * dwell;
  return {starts, reveal, duration: reveal + 69};
};
export const totalFrames = (props: ParallelBentoWallProps) =>
  buildTimeline(props.items.length).duration;
