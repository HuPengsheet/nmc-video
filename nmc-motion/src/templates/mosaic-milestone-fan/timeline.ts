import { Easing, interpolate } from 'remotion';
import { VIDEO } from '../../lib/video';

export const buildTimeline = (fps: number, showMilestone = true) => ({
  duration: 9 * fps,
  cameraPause: 0.08 * fps,
  cameraWide: 1.94 * fps,
  countComplete: 2 * fps,
  scanStart: 2.6 * fps,
  scanTravel: 0.91 * fps,
  scanSettle: 0.31 * fps,
  captionIn: Math.round(3.78 * fps),
  scatterStart: 5.4 * fps,
  showcaseIn: Math.round((showMilestone ? 5.43 : 3.07) * fps),
  counterEnd: Math.round(2.94 * fps),
  captionEnd: Math.round(5.69 * fps),
  wallEnd: Math.round((showMilestone ? 6.39 : 4.13) * fps),
});

export type Timeline = ReturnType<typeof buildTimeline>;

export const totalFrames = () => buildTimeline(VIDEO.fps).duration;

export const clamped = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

export const progress = (frame: number, from: number, to: number) =>
  interpolate(frame, [from, to], [0, 1], { ...clamped, easing: Easing.inOut(Easing.cubic) });
