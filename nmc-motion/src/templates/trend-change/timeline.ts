import type { Shot } from '../../lib/camera';
import type { TrendChangeProps } from './schema';
import { nodesFor } from './layout';

export const buildTimeline = (props: TrendChangeProps) => {
  const data = nodesFor(props);
  const cues = data.map((_, i) => {
    const arrive = 25 + 27 * i - (i * (i - 1)) / 2;
    return { arrive, leave: arrive + 25 };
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

export const totalFrames = (props: TrendChangeProps) =>
  buildTimeline(props).duration;
