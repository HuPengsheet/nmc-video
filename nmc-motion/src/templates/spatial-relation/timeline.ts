import type { Shot, TravelSegment } from '../../lib/camera';
import type { SpatialRelationProps } from './schema';
import { mapGeometry } from './layout';

export const totalFrames = ({ zones }: SpatialRelationProps) =>
  54 + zones.length * 76 + 94;
export const buildTimeline = (props: SpatialRelationProps) => {
  const geometry = mapGeometry(props);
  const shots: Shot[] = [{ at: 0, focusX: -84, focusY: 0, zoom: 1.05 }];
  const travels: TravelSegment[] = [];
  const cues = geometry.labels.map(({ x, y }, i) => {
    const start = 54 + i * 76;
    const arrive = start + 30;
    const leave = start + 76;
    const pose = { focusX: -85 + x * 0.14, focusY: y * 0.09, zoom: 1.06 };
    shots.push(
      { ...shots[shots.length - 1], at: start },
      { ...pose, at: arrive },
    );
    travels.push({ start, end: arrive });
    return { start, arrive, leave };
  });
  const duration = totalFrames(props);
  shots.push(
    { ...shots[shots.length - 1], at: duration - 94 },
    { ...geometry.wide, at: duration - 35 },
  );
  travels.push({ start: duration - 94, end: duration - 35 });
  return { geometry, shots, travels, cues, duration };
};
