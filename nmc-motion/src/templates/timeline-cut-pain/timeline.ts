import type {TimelineCutPainProps} from './schema';

export const buildTimeline = ({
  issues,
}: Pick<TimelineCutPainProps, 'issues'>) => {
  const stops = issues.map((_, i) => 28 + i * 46);
  const summary = stops[stops.length - 1] + 31;
  return {stops, summary, end: summary + 20};
};
export const totalFrames = (props: TimelineCutPainProps) =>
  buildTimeline(props).end + props.holdFrames;
