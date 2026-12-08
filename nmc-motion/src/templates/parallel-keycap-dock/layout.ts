// A fixed clearance around each switch keeps the wells and floating tags separate.
export const dockLayout = (count: number) => {
  const gap = 16;
  const size = Math.min(260, Math.floor((1152 - gap * (count - 1)) / count), count >= 4 ? 228 : 260);
  const plateWidth = count * size + (count - 1) * gap + 32;
  return {size, gap, plateWidth, width: plateWidth + 100, height: size + 154};
};
