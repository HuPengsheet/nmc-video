import type { Shot, TravelSegment } from '../../lib/camera';
import { stations } from './layout';
import type { ProductShowcaseProps } from './schema';

export const totalFrames = ({ features }: ProductShowcaseProps) =>
  40 + features.length * 76 + 86;

export const buildTimeline = (props: ProductShowcaseProps) => {
  const wide = { focusX: 0, focusY: -20, zoom: 1 };
  const shots: Shot[] = [
    { ...wide, at: 0 },
    { ...wide, at: 40 },
  ];
  const travels: TravelSegment[] = [];
  const cues = props.features.map(({ zone }, i) => {
    const module = stations[zone];
    const start = 40 + 76 * i;
    const arrive = start + 30;
    const leave = start + 76;
    const pose = {
      focusX: (module.x + module.w / 2 - 580) * 0.76 + module.side * 80,
      focusY: (module.y + module.h / 2 - 350) * 0.85,
      zoom: zone === 'topRight' || zone === 'bottomRight' ? 1.42 : 1.58,
    };
    shots.push({ ...pose, at: arrive }, { ...pose, at: leave });
    travels.push({ start, end: arrive });
    return { start, arrive, leave };
  });
  const duration = totalFrames(props);
  shots.push({ ...wide, at: duration - 36 });
  travels.push({ start: duration - 86, end: duration - 36 });
  return { shots, travels, cues, duration };
};
