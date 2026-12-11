import { Easing } from 'remotion';
import { VIDEO } from './video';

export type Shot = {
  at: number;
  focusX: number;
  focusY: number;
  screenX?: number;
  screenY?: number;
  zoom: number;
  ease?: (input: number) => number;
};

export type Camera = { x: number; y: number; zoom: number };

export const EASE_CAMERA = Easing.bezier(0.62, 0, 0.36, 1);
export const EASE_SETTLE = Easing.bezier(0.16, 1, 0.3, 1);

const toCamera = (shot: Shot): Camera => {
  const sx = shot.screenX ?? VIDEO.width / 2;
  const sy = shot.screenY ?? VIDEO.height / 2;
  return {
    x: shot.focusX - (sx - VIDEO.width / 2) / shot.zoom,
    y: shot.focusY - (sy - VIDEO.height / 2) / shot.zoom,
    zoom: shot.zoom,
  };
};

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

export const sampleCamera = (frame: number, shots: Shot[]): Camera => {
  if (shots.length === 0) {
    return { x: 0, y: 0, zoom: 1 };
  }
  if (frame <= shots[0].at) {
    return toCamera(shots[0]);
  }
  const last = shots[shots.length - 1];
  if (frame >= last.at) {
    return toCamera(last);
  }

  let i = 0;
  while (i < shots.length - 2 && frame >= shots[i + 1].at) {
    i += 1;
  }

  const from = toCamera(shots[i]);
  const to = toCamera(shots[i + 1]);
  const span = shots[i + 1].at - shots[i].at;
  const raw = span <= 0 ? 1 : (frame - shots[i].at) / span;
  const t = (shots[i + 1].ease ?? EASE_CAMERA)(clamp01(raw));

  return {
    x: from.x + (to.x - from.x) * t,
    y: from.y + (to.y - from.y) * t,
    zoom: from.zoom + (to.zoom - from.zoom) * t,
  };
};
