import type { ProportionBreakdownProps } from './schema';

export const segmentsFor = ({ segments }: ProportionBreakdownProps) => {
  const total = segments.reduce((sum, part) => sum + part.percent, 0);
  const ranked = segments
    .map((_, i) => i)
    .sort((a, b) => segments[b].percent - segments[a].percent);
  let start = 0;
  return segments.map((part, i) => {
    const length = (part.percent / total) * 100;
    const slice = { ...part, start, length, rank: ranked.indexOf(i) };
    start += length;
    return slice;
  });
};
