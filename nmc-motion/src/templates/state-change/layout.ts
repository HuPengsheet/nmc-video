// Each landing is lower than its predecessor. The drop happens inside the gate.
export const chamberOrigin = (i: number) => ({ x: i * 1140, y: i * 310 });
export const gateX = -150;
export const dockY = 476;
export const dockX = 172;

export const tokenPosition = (phase: number) => {
  const i = Math.floor(phase);
  const t = phase - i;
  const { x, y } = chamberOrigin(i);
  const drop = Math.min(1, Math.max(0, (dockX + t * 1140 - 928) / 124));
  return { x: x + dockX + t * 1140, y: y + dockY + 310 * drop };
};
