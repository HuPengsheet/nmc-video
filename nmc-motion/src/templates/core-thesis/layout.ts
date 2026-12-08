import { CoreThesisProps } from './schema';

export const thesisLayout = ({ pillars, thesis }: CoreThesisProps) => {
  const stations = pillars.map((_, i) => ({
    x: -610 + [0, 12, -4, 8][i],
    y: (i - (pillars.length - 1) / 2) * 152,
  }));
  const lines = thesis.split(/\r?\n/);
  let size = 62;
  while (
    size > 1 &&
    lines.reduce(
      (n, line) =>
        n +
        Math.max(
          1,
          Math.ceil(Array.from(line).length / Math.floor(525 / size)),
        ),
      0,
    ) *
      size *
      1.32 >
      234
  )
    size--;
  return { stations, size };
};
