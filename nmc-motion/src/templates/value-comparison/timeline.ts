import type { Shot } from '../../lib/camera';
import type { ValueComparisonProps } from './schema';
import { pillarsFor } from './layout';

export const buildTimeline = (props: ValueComparisonProps) => {
  const data = pillarsFor(props);
  const lead = data.findIndex((item) => item.peak);
  const cues = data.map((_, i) => {
    const order = i === lead ? data.length - 1 : i - Number(i > lead);
    const arrive = 26 + order * 20;
    return { arrive, leave: arrive + 32 };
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

export const totalFrames = (props: ValueComparisonProps) =>
  buildTimeline(props).duration;
