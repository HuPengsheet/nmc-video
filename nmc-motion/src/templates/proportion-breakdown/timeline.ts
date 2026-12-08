import type { Shot } from '../../lib/camera';
import type { ProportionBreakdownProps } from './schema';
import { segmentsFor } from './layout';

export const buildTimeline = (props: ProportionBreakdownProps) => {
  const data = segmentsFor(props);
  const cues = data.map((_, i) => {
    const arrive = 20 + 18 * i;
    return { arrive, leave: arrive + 30 };
  });
  const peak = Math.max(...cues.map((cue) => cue.arrive));
  const outroStart = peak + 23;
  const duration = outroStart + 53;
  const shots: Shot[] = [
    { at: 0, focusX: 960, focusY: 540, zoom: 0.97 },
    { at: 30, focusX: 960, focusY: 540, zoom: 1 },
    { at: peak + 8, focusX: 980, focusY: 535, zoom: 1.035 },
    { at: outroStart + 34, focusX: 960, focusY: 540, zoom: 1 },
  ];
  const travels = [{ start: 30, end: outroStart + 34 }];
  return { data, cues, shots, travels, duration, outroStart };
};

export const totalFrames = (props: ProportionBreakdownProps) =>
  buildTimeline(props).duration;
