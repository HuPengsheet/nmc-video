import type { Beat } from '../timeline/direct';

// Pure sampling keeps a single-shot render identical to seeking in the full film.
export function progress(frame: number, beat?: Beat, from = 0, to = 1) {
  if (!beat) return 0;
  const t = ((frame - beat.cue) / beat.motion - from) / (to - from);
  return Math.max(0, Math.min(t, 1));
}
export function ease(t: number) {
  return t * t * (3 - 2 * t);
}
