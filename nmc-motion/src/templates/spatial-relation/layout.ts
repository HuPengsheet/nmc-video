import type { SpatialRelationProps } from './schema';

const radii = [205, 330, 454];
export const mapGeometry = ({ zones }: SpatialRelationProps) => {
  const occupied = [{ x: 0, y: 22, w: 165, h: 222 }];
  const labels = [...zones]
    .sort((a, b) => a.ring - b.ring)
    .map((zone) => {
      const radius = radii[zone.ring - 1];
      const bearing = ((zone.angleDeg % 360) * Math.PI) / 180;
      const x = Math.cos(bearing) * radius;
      const y = Math.sin(bearing) * radius;
      const w = Math.max(
        222,
        zone.title.length * 28 + zone.distanceLabel.length * 17 + 70,
      );
      const h = 88;
      // Preserve the beacon's polar coordinate even when two bearings coincide.
      let labelX = x;
      let labelY = y;
      for (
        let i = 0;
        occupied.some(
          (b) =>
            Math.abs(labelX - b.x) < (w + b.w) / 2 + 12 &&
            Math.abs(labelY - b.y) < (h + b.h) / 2 + 12,
        );
        i++
      ) {
        const distance = 35 * (1 + Math.floor(i / 12));
        const a = bearing + ((i % 12) * Math.PI) / 6;
        labelX = x + distance * Math.cos(a);
        labelY = y + distance * Math.sin(a);
      }
      occupied.push({ x: labelX, y: labelY, w, h });
      return { ...zone, x, y, labelX, labelY, w, h };
    });
  const extent = Math.max(490, ...labels.map((z) => Math.abs(z.labelY) + 75));
  return {
    labels,
    radii,
    wide: { focusX: -100, focusY: 0, zoom: Math.min(0.96, 500 / extent) },
  };
};
