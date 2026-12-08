export const radius = 780;
export const onOrbit = (turns: number, r = radius) => {
  const angle = turns * Math.PI * 2;
  return { x: Math.sin(angle) * r, y: -Math.cos(angle) * r };
};

// Reserve a quadrant outside the tangent at each station for both lines of type.
export const stationLabel = (turns: number) => {
  const { x, y } = onOrbit(turns, radius + 95);
  const right = Math.abs(x) < 1 ? y < 0 : x > 0;
  return {
    x: x + (right ? 47 : -47),
    baseline: y + (y < -1 ? -155 : Math.abs(y) < 1 ? 165 : 96),
    anchor: right ? 'start' as const : 'end' as const,
  };
};
