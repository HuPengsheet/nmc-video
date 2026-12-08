import type { TrendChangeProps } from './schema';

export const nodesFor = ({ points }: TrendChangeProps) => {
  const min = Math.min(0, ...points.map((p) => p.value));
  const max = Math.max(0, ...points.map((p) => p.value));
  const nodes = points.map((p, i) => ({
    ...p,
    x: 110 + (1220 * i) / (points.length - 1),
    y: max === min ? 300 : 510 - (330 * (p.value - min)) / (max - min),
  }));
  // Harmonic-mean tangents keep the curve inside its neighbouring samples.
  return nodes.map((node, i) => {
    const before = node.y - (nodes[i - 1]?.y ?? node.y);
    const after = (nodes[i + 1]?.y ?? node.y) - node.y;
    const tangent =
      i === 0
        ? after
        : i === nodes.length - 1
          ? before
          : before * after > 0
            ? (2 * before * after) / (before + after)
            : 0;
    return { ...node, tangent };
  });
};
