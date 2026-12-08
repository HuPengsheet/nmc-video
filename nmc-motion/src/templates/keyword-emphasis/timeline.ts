import { Shot } from '../../lib/camera';
import { KeywordEmphasisProps } from './schema';
export const buildTimeline = ({ prefix }: KeywordEmphasisProps) => {
  const beat = Math.max(34, Math.min(90, Array.from(prefix).length * 3 + 14));
  const shots: Shot[] = [
    { at: 0, focusX: -150, focusY: -80, zoom: 1.27 },
    { at: beat - 5, focusX: -90, focusY: -60, zoom: 1.21 },
    { at: beat + 14, focusX: -92, focusY: 66, zoom: 1.41 },
    { at: beat + 39, focusX: -92, focusY: 66, zoom: 1.41 },
    { at: beat + 76, focusX: 0, focusY: 0, zoom: 1.15 },
  ];
  return {
    shots,
    beat,
    travels: [{ start: beat - 5, end: beat + 15 }],
    duration: beat + 106,
  };
};
export const totalFrames = (props: KeywordEmphasisProps) =>
  buildTimeline(props).duration;
