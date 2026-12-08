import type { SharedRect } from '../../lib/SharedElements';

export const MONITOR_RECT = { x: 72, y: 66, width: 1128, height: 634, borderRadius: 28 };
export const MONITOR_INNER_RECT = { x: 90, y: 84, width: 1092, height: 598, borderRadius: 16 };
export const CONSOLE_RECT = { x: 1236, y: 66, width: 612, height: 634, borderRadius: 28 };
export const TIMELINE_RECT = { x: 72, y: 726, width: 1776, height: 226, borderRadius: 26 };
export const place = ({x, y, width, height, borderRadius}: SharedRect) => ({
  position: 'absolute' as const, left: x, top: y, width, height, borderRadius, boxSizing: 'border-box' as const,
});
