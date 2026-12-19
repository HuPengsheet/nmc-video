import { defaults, type Props } from './schema';
export function timeline<T extends { frames: number }>(shots: readonly T[]) {
  let at = 0;
  return shots.map((shot) => {
    const from = at;
    at += shot.frames;
    return { ...shot, from, end: at };
  });
}
export const duration = ({ shots }: Props) => shots.reduce((sum, shot) => sum + shot.frames, 0);
export const TOTAL_FRAMES = duration(defaults);
