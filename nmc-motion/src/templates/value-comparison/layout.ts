import type { ValueComparisonProps } from './schema';

export const pillarsFor = ({ items }: ValueComparisonProps) => {
  const maximum = Math.max(...items.map((item) => item.value));
  const highlighted = items.findIndex((item) => item.highlight);
  const lead =
    highlighted < 0
      ? items.findIndex((item) => item.value === maximum)
      : highlighted;
  return items.map((item, i) => ({
    ...item,
    peak: i === lead,
    height: maximum ? (item.value / maximum) * 348 : 0,
  }));
};
