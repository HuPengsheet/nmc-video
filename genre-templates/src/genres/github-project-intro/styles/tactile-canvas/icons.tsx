import type { CSSProperties } from 'react';

type IconProps = { size?: number; color?: string; style?: CSSProperties };

const base = (size: number, style?: CSSProperties): CSSProperties => ({
  width: size,
  height: size,
  display: 'block',
  flexShrink: 0,
  ...style,
});

export const StarIcon = ({ size = 24, color = 'currentColor', style }: IconProps) => (
  <svg viewBox="0 0 24 24" style={base(size, style)} fill={color} aria-hidden>
    <path d="M12 2.2l2.94 6.34 6.94.72-5.16 4.76 1.44 6.84L12 17.66l-6.16 3.2 1.44-6.84L2.12 9.26l6.94-.72L12 2.2z" />
  </svg>
);

export const ForkIcon = ({ size = 24, color = 'currentColor', style }: IconProps) => (
  <svg viewBox="0 0 24 24" style={base(size, style)} fill="none" stroke={color} strokeWidth={2} aria-hidden>
    <circle cx="6" cy="5" r="2.6" />
    <circle cx="18" cy="5" r="2.6" />
    <circle cx="12" cy="19" r="2.6" />
    <path d="M6 7.6v2.2c0 2 1.6 3.6 3.6 3.6h4.8c2 0 3.6-1.6 3.6-3.6V7.6" strokeLinecap="round" />
    <path d="M12 13.4v3" strokeLinecap="round" />
  </svg>
);

export const ArrowIcon = ({ size = 24, color = 'currentColor', style }: IconProps) => (
  <svg viewBox="0 0 24 24" style={base(size, style)} fill="none" stroke={color} strokeWidth={2.4} aria-hidden>
    <path d="M4 12h15" strokeLinecap="round" />
    <path d="M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const CheckIcon = ({ size = 24, color = 'currentColor', style }: IconProps) => (
  <svg viewBox="0 0 24 24" style={base(size, style)} fill="none" stroke={color} strokeWidth={2.6} aria-hidden>
    <path d="M4.5 12.5l5 5L20 6.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const TerminalIcon = ({ size = 24, color = 'currentColor', style }: IconProps) => (
  <svg viewBox="0 0 24 24" style={base(size, style)} fill="none" stroke={color} strokeWidth={2} aria-hidden>
    <rect x="2.5" y="3.5" width="19" height="17" rx="3.5" />
    <path d="M6.5 9l3 3-3 3" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M12.5 15h5" strokeLinecap="round" />
  </svg>
);

export const formatCount = (n: number): string => {
  if (n >= 1000000) return `${(n / 1000000).toFixed(1).replace(/\.0$/, '')}m`;
  if (n >= 1000) return `${(n / 1000).toFixed(1).replace(/\.0$/, '')}k`;
  return String(n);
};
