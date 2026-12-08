import { Shot } from '../../lib/camera';
import { stations } from './layout';
import { ConceptIntroProps } from './schema';

export const buildTimeline = ({ facets }: ConceptIntroProps) => {
  const shots: Shot[] = [{ at: 0, focusX: 0, focusY: -32, zoom: 1.32 }];
  const cues = facets.map((_, i) => {
    const start = 38 + 43 * i;
    const arrive = start + 17;
    const leave = start + 40;
    const { x, y } = stations[i];
    shots.push(
      { ...shots[shots.length - 1], at: start },
      { at: arrive, focusX: x * 0.42, focusY: y * 0.4, zoom: 1.34 },
    );
    return { start, arrive, leave };
  });
  const end = cues[cues.length - 1].leave;
  shots.push(
    { ...shots[shots.length - 1], at: end },
    { at: end + 32, focusX: -12, focusY: 18, zoom: 1.13 },
  );
  return {
    shots,
    cues,
    end,
    travels: cues.map((c) => ({ start: c.start, end: c.arrive })),
    duration: end + 60,
  };
};
export const totalFrames = (props: ConceptIntroProps) =>
  buildTimeline(props).duration;
