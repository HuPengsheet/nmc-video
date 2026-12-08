import type {FeedbackLoopProps} from './schema';

export const buildTimeline = ({nodes}: FeedbackLoopProps) => {
  const interval = 36;
  const firstHit = 14;
  const period = nodes.length * interval;
  const pullback = firstHit + period;
  return {interval, firstHit, period, pullback, duration:pullback+period};
};
export const totalFrames = (props: FeedbackLoopProps) => buildTimeline(props).duration;
