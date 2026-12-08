import { sequenceShots } from '../comparison/objects';
import type { CauseEffectProps } from './schema';
export function buildTimeline({ causes }: CauseEffectProps) {
  const catalyst = 22 * causes.length + 5,
    effect = catalyst + 32;
  return sequenceShots(
    [
      ...causes.map((_, i) => ({
        at: i * 22,
        focusX: 835,
        focusY: 520 + i * 9,
        zoom: 1.04,
      })),
      { at: catalyst, focusX: 905, focusY: 525, zoom: 1.07 },
      { at: effect + 12, focusX: 1100, focusY: 530, zoom: 1.13 },
      { at: effect + 63, focusX: 960, focusY: 540, zoom: 1 },
    ],
    effect + 86,
  );
}
export const totalFrames = (props: CauseEffectProps) =>
  buildTimeline(props).duration;
