import { alpha } from '../lib/color';
import { useStyle } from '../styles/context';

export function Wave({ kind, index }: { kind: 'keep' | 'filler' | 'pause'; index: number }) {
  const {
    palette: { surface: paper },
  } = useStyle();
  return (
    <svg
      width="100%"
      height="52"
      viewBox="0 0 240 52"
      preserveAspectRatio="none"
      style={{ display: 'block' }}
    >
      <path d="M0 26h240" stroke={alpha(paper, 0.65)} strokeWidth={kind === 'pause' ? 3 : 1} />
      {kind !== 'pause' &&
        Array.from({ length: 48 }, (_, i) => {
          const texture = Math.abs(Math.cos(i * 1.28 + index) * Math.sin(i * 0.19 + index));
          const h =
            kind === 'keep' ? 4 + 43 * texture : 2 + 26 * texture * Math.exp(-Math.pow((i - 17) / 8, 2));
          return <rect key={i} x={i * 5} y={(52 - h) / 2} width="3" height={h} rx="1.5" fill={paper} />;
        })}
    </svg>
  );
}
