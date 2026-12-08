export const DISC = 760;
export const ORBIT = 323;
export const TILE = 164;
export const HUB = 240;

export const centered = (size: number) => ({
  position: 'absolute' as const,
  left: -size / 2,
  top: -size / 2,
  width: size,
  height: size,
});
