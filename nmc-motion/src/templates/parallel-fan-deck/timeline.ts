import { ParallelFanDeckProps } from './schema';

export const buildTimeline = (count: number) => {
  const fan = 36;
  const open = 68;
  const spotlightLength = Math.round(110 + (count - 4) * 10);
  const cues = Array.from(
    { length: count + 1 },
    (_, i) => open + Math.round((i * spotlightLength) / count),
  );
  const outro = cues[count];
  return { fan, open, cues, outro, duration: outro + 52 };
};

export const totalFrames = (props: ParallelFanDeckProps) =>
  buildTimeline(props.items.length).duration;
