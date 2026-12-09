import { VIDEO } from '../../lib/video';
import { makeBitmap } from './glyphBitmap';

export const CENTER = { x: VIDEO.width / 2, y: VIDEO.height / 2 };
const COLUMNS = 35;
const ROWS = 15;
const STEP_X = 50;
const STEP_Y = 57;
export const TILE = { width: 44, height: 50 };
export const GRID_WIDTH = (COLUMNS - 1) * STEP_X;
export const GRID_LEFT = CENTER.x - GRID_WIDTH / 2;
const GRID_TOP = CENTER.y - (ROWS - 1) * STEP_Y / 2;

export const hashUnit = (seed: number) => {
  let mixed = Math.imul(seed ^ 0x9e3779b9, 0x21f0aaad);
  mixed = Math.imul(mixed ^ (mixed >>> 16), 0x735a2d97);
  return ((mixed ^ (mixed >>> 15)) >>> 0) / 0x100000000;
};

export const CELLS = Array.from({ length: COLUMNS * ROWS }, (_, id) => {
  const col = id % COLUMNS;
  const row = Math.floor(id / COLUMNS);
  return {
    id,
    x: GRID_LEFT + STEP_X * col,
    y: GRID_TOP + STEP_Y * row,
    col,
    row,
    hero: col === (COLUMNS - 1) / 2 && row === (ROWS - 1) / 2,
    phase: hashUnit(id + 713),
    drift: hashUnit(id + 4291),
  };
});

export type Cell = (typeof CELLS)[number];

export const makeMosaic = (text: string) => {
  const bitmap = makeBitmap(text);
  const firstRow = bitmap.findIndex((row) => row.includes('1'));
  const lastRow = bitmap.length - 1 - [...bitmap].reverse().findIndex((row) => row.includes('1'));
  const left = Math.floor((COLUMNS - bitmap[0].length) / 2);
  const top = 6 - Math.floor((firstRow + lastRow) / 2);
  const lit = (col: number, row: number) => bitmap[row - top]?.[col - left] === '1';
  const cells = CELLS.filter(({ col, row }) => lit(col, row));

  // Trace only the exposed edges, including the counters inside the numerals.
  const outline = cells.map(({ x, y, col, row }) => {
    const [l, r] = [x - STEP_X / 2, x + STEP_X / 2];
    const [t, b] = [y - STEP_Y / 2, y + STEP_Y / 2];
    return [
      lit(col, row - 1) ? '' : `M${l} ${t}H${r}`,
      lit(col + 1, row) ? '' : `M${r} ${t}V${b}`,
      lit(col, row + 1) ? '' : `M${r} ${b}H${l}`,
      lit(col - 1, row) ? '' : `M${l} ${b}V${t}`,
    ].join('');
  }).join('');

  return {
    ids: new Set(cells.map(({ id }) => id)),
    outline,
    captionTop: GRID_TOP + (top + lastRow) * STEP_Y + TILE.height / 2 + 78,
  };
};
