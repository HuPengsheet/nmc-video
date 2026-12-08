import type { SafeZone } from './manifest';

export type Rect = { x: number; y: number; width: number; height: number };

export const FACE_EXCLUSION = { x: 620, y: 110, width: 680, height: 740 } as const;
export const SUBTITLE_EXCLUSION = { x: 0, y: 900, width: 1920, height: 180 } as const;
export const SAFE_ZONES = {
  full: { x: 96, y: 72, width: 1728, height: 936 },
  left_rail: { x: 72, y: 140, width: 500, height: 700 },
  right_rail: { x: 1348, y: 140, width: 500, height: 700 },
  top_corner: { x: 72, y: 52, width: 516, height: 112 },
  lower_third: { x: 72, y: 708, width: 516, height: 160 },
} as const satisfies Record<SafeZone, Rect>;

/** Positive-area intersection in stage pixels. Touching edges do not overlap. */
export const intersectsRect = (a: Rect, b: Rect) =>
  Math.max(a.x, b.x) < Math.min(a.x + a.width, b.x + b.width) &&
  Math.max(a.y, b.y) < Math.min(a.y + a.height, b.y + b.height);
