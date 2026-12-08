import { sequenceShots } from '../comparison/objects';
import type { HierarchyProps } from './schema';
import { branchX } from './layout';
export function buildTimeline({ branches }: HierarchyProps) {
  const settle = 54 + branches.length * 38;
  return sequenceShots(
    [
      { at: 0, focusX: 960, focusY: 470, zoom: 1.06 },
      ...branches.map((_, i) => ({
        at: 34 + 38 * i,
        focusX: 960 + (branchX(i, branches.length) - 960) * 0.18,
        focusY: 550,
        zoom: 1.055,
      })),
      { at: settle, focusX: 960, focusY: 520, zoom: 1 },
    ],
    settle + 22,
  );
}
export const totalFrames = (props: HierarchyProps) =>
  buildTimeline(props).duration;
