import type {ChaosToClarityProps} from './schema';

export const buildTimeline = ({holdFrames}: ChaosToClarityProps) => ({
  pulse: 90,
  settle: 171,
  duration: 171 + holdFrames,
});
export const totalFrames = (props: ChaosToClarityProps) =>
  buildTimeline(props).duration;
