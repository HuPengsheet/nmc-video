import type { OverlayKeywordCardProps } from './schema';

type TimingProps = Pick<OverlayKeywordCardProps, 'holdFrames' | 'exitAnimation'>;

export const buildTimeline = ({ holdFrames, exitAnimation }: TimingProps) => {
  const exitStart = 44 + holdFrames;
  return { entranceFrames: 18, emphasis: 26, exitStart, duration: exitStart + (exitAnimation ? 16 : 0) };
};

export const totalFrames = (props: TimingProps) => buildTimeline(props).duration;
