export const WIDTH = 560;
export const HEIGHT = 310;
const GAP = 28;

export const layoutWall = (count: number) => {
  const rows = Math.ceil(count / 2);
  const height = rows * (HEIGHT + GAP) - GAP;
  const wallX = 1130;
  const cells = Array.from({length: count}, (_, i) => {
    const row = Math.floor(i / 2);
    const columns = Math.min(2, count - row * 2);
    const x = wallX + ((i % 2) - (columns - 1) / 2) * (WIDTH + GAP);
    const y = 540 + (row - (rows - 1) / 2) * (HEIGHT + GAP);
    return {x, y, dark: (row + i % 2) % 2 === 1};
  });
  return {cells, wideZoom: Math.min(1.06, 884 / height), headerTop: 540 - height / 2 + 12};
};
