import { KeywordEmphasisProps } from './schema';

export const posterLayout = ({ prefix }: KeywordEmphasisProps) => {
  const rows = prefix
    .split(/\r?\n/)
    .filter(Boolean)
    .map((row) => Array.from(row));
  if (rows.length === 1 && rows[0].length > 9) {
    const chars = rows[0];
    rows.splice(
      0,
      1,
      chars.slice(0, Math.ceil(chars.length / 2)),
      chars.slice(Math.ceil(chars.length / 2)),
    );
  }
  const size = Math.min(
    86,
    874 / Math.max(1, ...rows.map((row) => row.length)),
    226 / Math.max(1, rows.length),
  );
  return { rows, size };
};
