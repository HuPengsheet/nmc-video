import type { TimelineEvolutionProps } from './schema';

export const epochPositions = (eras: TimelineEvolutionProps['eras']) => {
  const widths = eras.map(({scale}) => 188 + scale * 1.35);
  const gap = Math.min(140, (1640 - widths.reduce((a,b) => a+b,0)) / (eras.length-1));
  const total = widths.reduce((a,b) => a+b,0) + gap*(eras.length-1);
  let left = (1920-total)/2;
  return eras.map(({scale},i) => {
    const height = 208 + scale*1.48;
    const bottom = 851 - 205*i/(eras.length-1);
    const card = {left, top:bottom-height, width:widths[i], height};
    left += widths[i]+gap;
    return card;
  });
};
