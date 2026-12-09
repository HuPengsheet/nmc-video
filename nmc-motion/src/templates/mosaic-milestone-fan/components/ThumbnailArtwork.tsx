import { memo } from 'react';
import { alpha } from '../../../lib/color';
import { COLORS, FONT_STACK, MONO_FONT_STACK } from '../../../styles/tactile-canvas/theme';
import { hashUnit, TILE, type Cell } from '../layout';

export const thumbnailColors = ({ id, hero }: Cell) => {
  const tone = hashUnit(id + 31);
  const background = hero || tone >= 0.64 ? COLORS.ink : tone < 0.12 ? COLORS.accent : COLORS.paper;
  return {
    background,
    foreground: background === COLORS.paper ? COLORS.ink : COLORS.paper,
    highlight: background === COLORS.accent ? COLORS.paper : COLORS.accent,
  };
};

const CenterArtwork = () => (
  <>
    <rect x="4.5" y="3.5" width="10.4" height="4.7" rx="2" fill={COLORS.accent} />
    <text x="9.7" y="6.85" textAnchor="middle" fontFamily={FONT_STACK} fontSize="3.0" fontWeight="800" fill={COLORS.paper}>数据</text>
    <text x="36" y="7.2" textAnchor="end" fontFamily={MONO_FONT_STACK} fontSize="3.1" fill={COLORS.paper}>03</text>
    <text x="4.8" y="14" fontFamily={FONT_STACK} fontSize="6.1" fontWeight="850" fill={COLORS.paper}>数值对比</text>
    <rect x="4.5" y="18" width="35" height="23" rx="3" fill={alpha(COLORS.paper, 0.13)} />
    <path d="M8 36.8H36M8 30H36M8 23H36" fill="none" stroke={alpha(COLORS.paper, 0.23)} strokeWidth="0.35" />
    {[7, 11, 9, 15, 19].map((height, index) => (
      <rect key={index} x={9 + index * 5.65} y={37 - height} width="3.7" height={height} rx="1.15" fill={index === 4 ? COLORS.accent : COLORS.paper} />
    ))}
    <text x="5" y="46" fontFamily={FONT_STACK} fontSize="3.5" fontWeight="750" fill={COLORS.paper}>柱图</text>
    <circle cx="36.5" cy="44.8" r="1.2" fill={COLORS.accent} />
  </>
);

const MiniMotif = ({ seed, foreground, highlight }: { seed: number; foreground: string; highlight: string }) => {
  switch (seed % 6) {
    case 0:
      return (
        <text x="22" y="31" textAnchor="middle" fill={foreground} fontSize="13" fontWeight="780" fontFamily={MONO_FONT_STACK}>
          {String((seed * 7) % 100).padStart(2, '0')}
        </text>
      );
    case 1:
      return [8, 13, 10, 16, 19].map((height, index) => (
        <rect key={index} x={8 + index * 6} y={36 - height} width="4" height={height} rx="1.2" fill={index === 4 ? highlight : foreground} />
      ));
    case 2:
      return (
        <>
          <circle cx="22" cy="26" r="9" stroke={foreground} strokeOpacity="0.3" fill="none" strokeWidth="2.3" />
          <path d="M22 17A9 9 0 1 1 13 26" stroke={highlight} fill="none" strokeWidth="2.3" strokeLinecap="round" />
          <circle cx="22" cy="26" r="2.3" fill={foreground} />
        </>
      );
    case 3:
      return [5, 9, 15, 8, 20, 13, 7, 11, 5].map((height, index) => (
        <rect key={index} x={8 + index * 3.25} y={26 - height / 2} width="2" height={height} rx="1" fill={index === 4 ? highlight : foreground} />
      ));
    case 4:
      return Array.from({ length: 6 }, (_, index) => (
        <rect key={index} x={10 + (index % 3) * 8.5} y={18 + Math.floor(index / 3) * 9} width="6.5" height="6.5" rx="1.6" fill={index === 4 ? highlight : foreground} opacity={index === 4 ? 1 : 0.77} />
      ));
    default:
      return (
        <>
          <path d="M11 31L22 21L32 28M22 21V33" stroke={foreground} strokeWidth="1.15" opacity="0.55" fill="none" />
          <circle cx="11" cy="31" r="2.6" fill={foreground} />
          <circle cx="32" cy="28" r="2.6" fill={foreground} />
          <circle cx="22" cy="33" r="2.3" fill={foreground} />
          <circle cx="22" cy="21" r="3.8" fill={highlight} />
        </>
      );
  }
};

export const ThumbnailArtwork = memo(({ cell }: { cell: Cell }) => {
  const { foreground, highlight } = thumbnailColors(cell);
  const seed = Math.floor(hashUnit(cell.id + 486) * 900);

  return (
    <svg width="100%" height="100%" viewBox={`0 0 ${TILE.width} ${TILE.height}`} aria-hidden>
      {cell.hero ? <CenterArtwork /> : (
        <>
          <rect x="6" y="6" width={10 + seed % 13} height="2.2" rx="1.1" fill={foreground} />
          <circle cx="36" cy="7" r="1.65" fill={highlight} />
          <rect x="5" y="13" width="34" height="25" rx="3" fill={foreground} opacity="0.09" />
          <MiniMotif seed={seed} foreground={foreground} highlight={highlight} />
          <rect x="6" y="42" width={9 + seed % 10} height="2.2" rx="1.1" fill={foreground} opacity="0.58" />
          <rect x="31" y="42" width="6" height="2.2" rx="1.1" fill={foreground} opacity="0.32" />
        </>
      )}
    </svg>
  );
});
