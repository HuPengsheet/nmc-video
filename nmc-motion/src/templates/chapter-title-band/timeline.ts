import type { ChapterTitleBandProps } from './schema';

export const buildTimeline = ({ holdFrames, exitAnimation }: ChapterTitleBandProps) => {
  const holdStart = 44;
  const exitStart = holdStart + holdFrames;
  return { enterDuration: 18, emphasis: 26, holdStart, exitStart, duration: exitStart + (exitAnimation ? 16 : 0) };
};
export const totalFrames = (props: ChapterTitleBandProps) => buildTimeline(props).duration;
