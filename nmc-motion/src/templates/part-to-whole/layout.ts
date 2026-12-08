import type { PartToWholeProps } from './schema';

export const tray = { x: 426, y: 225, w: 1068, h: 630 };
export const scatter = (i: number, n: number) => {
  const upper = Math.ceil(n / 2),
    first = i < upper,
    count = first ? upper : n - upper;
  return {
    x:
      960 +
      ((first ? i : i - upper) - (count - 1) / 2) * (count === 3 ? 525 : 690),
    y: (first ? 315 : 765) + [0, 30, -21, 9, -15][i],
  };
};

// Reserve label space in each cell and distribute the remaining width by weight.
export function assembly(parts: PartToWholeProps['parts']) {
  const largest = Math.max(...parts.map((p) => p.weight));
  const weights = parts.map((p) => p.weight / largest);
  const split = Math.ceil(parts.length / 2),
    gap = 8,
    padding = 13;
  const topSum = weights.slice(0, split).reduce((a, b) => a + b, 0);
  const total = weights.reduce((a, b) => a + b, 0);
  const innerHeight = tray.h - 2 * padding - gap;
  const topHeight = 205 + ((innerHeight - 410) * topSum) / total;
  return [weights.slice(0, split), weights.slice(split)].flatMap((row, r) => {
    let x = tray.x + padding;
    const sum = row.reduce((a, b) => a + b, 0);
    const space =
      tray.w - 2 * padding - gap * (row.length - 1) - 215 * row.length;
    return row.map((weight) => {
      const w = 215 + space * (sum ? weight / sum : 1 / row.length);
      const room = {
        x,
        y: tray.y + padding + (r ? topHeight + gap : 0),
        w,
        h: r ? innerHeight - topHeight : topHeight,
      };
      x += w + gap;
      return room;
    });
  });
}
