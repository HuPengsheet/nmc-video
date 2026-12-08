import { Easing } from 'remotion';
import { VIDEO } from '../theme';

/**
 * 无限画布相机。
 *
 * 世界坐标里所有内容都有真实位置；每一"机位"只声明三件事：
 *   1. 要看世界的哪个点（focusX / focusY）
 *   2. 这个点落在屏幕的哪里（screenX / screenY）—— 故意偏离中心，避免 PPT 正中对齐
 *   3. 缩放（zoom）
 * 由这三者反推出相机的平移量，机位之间的数值插值就是运镜。
 */

export type Shot = {
  /** 到达该机位的时间（帧） */
  at: number;
  focusX: number;
  focusY: number;
  screenX?: number;
  screenY?: number;
  zoom: number;
  /** 本段缓动，缺省为全局缓动 */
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

/** 按机位表取某一帧的相机状态，两端自动夹住。 */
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

/* ------------------------------------------------------------------ */

export type TrackKey = { at: number; value: number; ease?: (input: number) => number };

/** 标量轨道：轴线进度、聚焦权重这类"跟着时间走"的数值都走它。 */
export const sampleTrack = (frame: number, keys: TrackKey[]): number => {
  if (keys.length === 0) {
    return 0;
  }
  if (frame <= keys[0].at) {
    return keys[0].value;
  }
  const last = keys[keys.length - 1];
  if (frame >= last.at) {
    return last.value;
  }

  let i = 0;
  while (i < keys.length - 2 && frame >= keys[i + 1].at) {
    i += 1;
  }

  const span = keys[i + 1].at - keys[i].at;
  const raw = span <= 0 ? 1 : (frame - keys[i].at) / span;
  const t = (keys[i + 1].ease ?? EASE_CAMERA)(clamp01(raw));
  return keys[i].value + (keys[i + 1].value - keys[i].value) * t;
};

/* ------------------------------------------------------------------ */

export type TravelSegment = { start: number; end: number };

/**
 * 运镜途中给一点极轻的横滚（0 → 峰值 → 0），
 * 落地时角度归零，所以文字始终是正的。
 */
export const travelRoll = (
  frame: number,
  segments: TravelSegment[],
  degrees = 0.85,
): number => {
  for (const segment of segments) {
    if (frame >= segment.start && frame <= segment.end) {
      const t = (frame - segment.start) / Math.max(1, segment.end - segment.start);
      return Math.sin(Math.PI * t) * degrees;
    }
  }
  return 0;
};
