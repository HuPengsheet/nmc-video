import { sequenceShots } from '../comparison/objects';
import type { PartToWholeProps } from './schema';
import { scatter } from './layout';

export function buildTimeline({ parts }: PartToWholeProps) {
  const assemblyAt = 33 + parts.length * 23;
  return sequenceShots(
    [
      { at: 0, focusX: 960, focusY: 540, zoom: 0.95 },
      ...parts.map((_, i) => {
        const point = scatter(i, parts.length);
        return {
          at: 24 + i * 23,
          focusX: 960 + (point.x - 960) * 0.11,
          focusY: 540 + (point.y - 540) * 0.1,
          zoom: 1.025,
        };
      }),
      { at: assemblyAt, focusX: 960, focusY: 540, zoom: 0.99 },
      { at: assemblyAt + 34, focusX: 960, focusY: 533, zoom: 1.055 },
      { at: assemblyAt + 66, focusX: 960, focusY: 540, zoom: 1 },
    ],
    assemblyAt + 82,
  );
}
export const totalFrames = (props: PartToWholeProps) =>
  buildTimeline(props).duration;
