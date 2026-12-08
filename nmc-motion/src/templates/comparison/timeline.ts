import { sequenceShots } from './objects';
import type { ComparisonProps } from './schema';
import { rowY } from './layout';

export function buildTimeline({ pairs }: ComparisonProps) {
  const settle = 60 + 30 * pairs.length;
  return sequenceShots(
    [
      { at: 0, focusX: 960, focusY: 525, zoom: 0.98 },
      ...pairs.map((_, i) => ({
        at: 48 + i * 30,
        focusX: 974,
        focusY: 500 + rowY(i) * 0.19,
        zoom: 1.045,
      })),
      { at: settle, focusX: 960, focusY: 540, zoom: 1 },
    ],
    settle + 24,
  );
}
export const totalFrames = (props: ComparisonProps) =>
  buildTimeline(props).duration;
