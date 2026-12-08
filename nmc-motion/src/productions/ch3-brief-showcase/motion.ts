import type {CSSProperties} from 'react';
import {spring} from 'remotion';
import {VIDEO} from '../../theme';
import {SPRING_POP} from '../../lib/tactile';

const SPRING_MOVE = {damping: 24, stiffness: 180, mass: 1};

export function motion(frame: number, start: number, frames: number, bounce = false) {
  if (frame <= start) return 0;
  if (frame >= start + frames) return 1;
  return spring({frame: frame - start, fps: VIDEO.fps, durationInFrames: frames,
    config: bounce ? SPRING_POP : {...SPRING_MOVE, overshootClamping: true}});
}
export const ramp = (frame: number, start: number, end: number) =>
  Math.min(1, Math.max(0, (frame - start) / (end - start)));
export const box = (left: number, top: number, width?: number, height?: number): CSSProperties =>
  ({position: 'absolute', left, top, width, height});
export const mono = '"DejaVu Sans Mono", monospace';
