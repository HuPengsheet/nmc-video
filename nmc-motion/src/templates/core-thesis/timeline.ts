import { Shot } from '../../lib/camera';
import { CoreThesisProps } from './schema';

export const buildTimeline = ({ pillars }: CoreThesisProps) => {
  const cues = pillars.map((_, i) => ({ arrive: i * 18, leave: i * 18 + 19 }));
  const last = cues[cues.length - 1].leave;
  const reveal = last + 17;
  const shots: Shot[] = [
    { at: 0, focusX: -364, focusY: -55, zoom: 1.38 },
    { at: last, focusX: -262, focusY: 0, zoom: 1.24 },
    { at: reveal + 18, focusX: 68, focusY: 0, zoom: 1.34 },
    { at: reveal + 42, focusX: 68, focusY: 0, zoom: 1.34 },
    { at: reveal + 78, focusX: 0, focusY: 0, zoom: 1.15 },
  ];
  return {
    cues,
    last,
    reveal,
    shots,
    travels: [{ start: last, end: reveal + 18 }],
    duration: reveal + 102,
  };
};
export const totalFrames = (props: CoreThesisProps) =>
  buildTimeline(props).duration;
