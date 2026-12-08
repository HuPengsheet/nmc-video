const HEX_RE = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;

const toRgb = (input: string) => {
  const trimmed = input.trim();
  const match = HEX_RE.exec(trimmed);
  if (!match) {
    throw new Error(
      `[nmc-motion] alpha(): expected 3- or 6-digit hex color (e.g. "#RRGGBB" or "#RGB"), got "${input}"`,
    );
  }
  let hex = match[1];
  if (hex.length === 3) {
    hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2];
  }
  return {
    r: parseInt(hex.slice(0, 2), 16),
    g: parseInt(hex.slice(2, 4), 16),
    b: parseInt(hex.slice(4, 6), 16),
  };
};

/** 将风格调色板里的 3/6 位 hex 色值按透明度展开，严格拒绝非法输入与带 alpha 的 4/8 位 hex。 */
export const alpha = (hex: string, a: number) => {
  if (typeof a !== 'number' || !Number.isFinite(a)) {
    throw new Error(`[nmc-motion] alpha(): expected finite opacity number, got ${String(a)}`);
  }
  const { r, g, b } = toRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${a})`;
};
