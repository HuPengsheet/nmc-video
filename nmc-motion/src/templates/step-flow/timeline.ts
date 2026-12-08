import type { StepFlowProps } from './schema';

export const buildTimeline = ({ steps }: StepFlowProps) => {
  const ignite = steps.map((_, i) => 78 + i * 25);
  const finish = ignite[ignite.length - 1] + 26;
  const shots = [
    {at: 0, focusX: 960, focusY: 540, zoom: 0.98},
    {at: 62, focusX: 960, focusY: 545, zoom: 1.015},
    {at: finish, focusX: 960, focusY: 554, zoom: 1.04},
    {at: finish + 26, focusX: 960, focusY: 540, zoom: 1},
  ];
  const progress = ignite.map((at, value) => ({at, value, ease: (t: number) => t}));
  return { shots, progress, ignite, travels: [{start: 40, end: 68}], duration: finish + 45 };
};

export const totalFrames = (props: StepFlowProps) => buildTimeline(props).duration;
