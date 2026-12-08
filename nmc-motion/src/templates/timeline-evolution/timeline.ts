import type { TimelineEvolutionProps } from './schema';

export const buildTimeline = ({ eras }: TimelineEvolutionProps) => {
  const cursor = eras.map((_, index) => ({at: 4 + index * 31, value: index}));
  const last = cursor[cursor.length - 1].at;
  const shots = [
    {at: 0, focusX: 893, focusY: 568, zoom: 1.045},
    {at: last / 2, focusX: 952, focusY: 542, zoom: 1.08},
    {at: last + 9, focusX: 1000, focusY: 515, zoom: 1.065},
    {at: last + 48, focusX: 960, focusY: 540, zoom: 1},
  ];
  return {shots, cursor, travels: [{start: 4, end: last}], duration: last + 70};
};

export const totalFrames = (props: TimelineEvolutionProps) => buildTimeline(props).duration;
