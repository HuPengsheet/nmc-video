import { interpolate } from 'remotion';
import type { MotionDeskProps } from './schema';

export const totalFrames = (props: MotionDeskProps) => props.durationInFrames;
export const deskFrame = (frame: number, props: MotionDeskProps) => frame * 740 / totalFrames(props);
export const ramp = (frame: number, start: number, end: number) =>
  interpolate(frame, [start, end], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
export function speakerFraming(frame: number) {
  const split = ramp(frame, 582, 608);
  const metric = ramp(frame, 409, 430) - ramp(frame, 498, 524);
  return {
    scale: 1 + 0.18 * (ramp(frame, 264, 375) - ramp(frame, 404, 433)) - 0.1 * split,
    x: -155 * split - 325 * metric,
  };
}
