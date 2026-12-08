import type {WorkloadHandoverProps} from './schema';

export const BEATS = {
  rise: 36,
  burst: 42,
  stagger: 19,
  gauge: 104,
  surge: 111,
  warning: 130,
  takeover: 152,
  dock: 164,
  hold: 210,
} as const;
export const buildTimeline = (count: number) => {
  const shift = (count - 3) * BEATS.stagger;
  return {
    burst: Array.from(
      {length: count},
      (_, i) => BEATS.burst + i * BEATS.stagger,
    ),
    gauge: BEATS.gauge + shift,
    surge: BEATS.surge + shift,
    warning: BEATS.warning + shift,
    takeover: BEATS.takeover + shift,
    dock: Array.from(
      {length: count},
      (_, i) => BEATS.dock + shift + ((count - 1 - i) * 24) / (count - 1),
    ),
    hold: BEATS.hold + shift,
  };
};
export const totalFrames = ({tasks, holdFrames = 30}: WorkloadHandoverProps) =>
  buildTimeline(tasks.length).hold + holdFrames;
