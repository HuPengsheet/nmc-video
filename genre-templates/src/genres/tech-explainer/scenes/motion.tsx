import { interpolateColors } from 'remotion';
import type { ReactNode } from 'react';
import type { Chart } from '../diagram-schema';
import { move, ramp, T, lerp } from '../styles/technical-diagrams';
export type Motion = {
  old?: Chart;
  frame: number;
  phase: number;
  p: number;
  dark: boolean;
  minimal?: boolean;
  fg: string;
  main: string;
  alt: string;
  detail: string;
  faint: string;
};
export function size(text: string, max: number, width: number) {
  const units = Array.from(text).reduce(
    (v, c) => v + (/[\u0300-\u036f]/.test(c) ? 0 : /[\x00-\x7f]/.test(c) ? 0.63 : 1),
    0,
  );
  return Math.min(max, width / units);
}
export function shade(a: string, b: string, p: number) {
  return a === b ? a : interpolateColors(p, [0, 1], [a, b]);
}
export function reveal(a: string | undefined, b: string, p: number, fn: (v: string) => ReactNode) {
  if (!a || a === b || p >= 1) return fn(b);
  return (
    <>
      <g opacity={1 - ramp(p, 0, 0.5)} transform={move(0, -12 * p)}>
        {fn(a)}
      </g>
      <g opacity={ramp(p, 0.4, 0.6)} transform={move(0, 12 * (1 - p))}>
        {fn(b)}
      </g>
    </>
  );
}
export function label(
  a: string | undefined,
  b: string,
  p: number,
  x: number,
  y: number,
  color: string,
  width: number,
  font = 44,
  mono = false,
) {
  return reveal(a, b, p, (v) => (
    <T x={x} y={y} c={color} w={650} mono={mono} s={size(v, font, width)}>
      {v}
    </T>
  ));
}
export function weight(a: number | undefined, b: number, j: number, p: number) {
  return lerp(+(j === (a ?? b)), +(j === b), p);
}
