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


export const CopyIcon = ({size = 24}: IconProps) => <svg viewBox="0 0 24 24" style={base(size)} aria-hidden fill="none" stroke="currentColor" strokeWidth={1.8}>
  <rect x="8" y="8" width="12" height="12" rx="2" />
  <path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3" />
</svg>;

const marks: Record<string, React.ReactNode> = {
  orca: <path fill="currentColor" fillRule="evenodd" stroke="none" d="M2 12c1-3 5-6 9-5l3-5c1 2 1 4 1 5 3 0 5 1 6 3l2-2c1 2 0 4-2 5-2 6-7 8-13 6-3-1-6-3-6-7Zm3 1c2 3 9 3 14 0-2 4-5 6-10 5-2-.5-4-2-4-5Zm7-2a1.8 1.15-15 1 0 3.5-.7 1.8 1.15-15 1 0-3.5.7Z" />,
  strata: <><path d="m3 7.5 9-5 9 5-9 5-9-5Z" /><path d="m3 12 9 5 9-5M3 16.5l9 5 9-5" /></>,
  design: <><path d="M5 2.7h9l5 5v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-17a1 1 0 0 1 1-1Z" /><path d="M14 3v5h5M7.5 17v-5l2 2.4 2-2.4v5m3.5-3.5v3m-1.2-1.1 1.2 1.2 1.2-1.2" /></>,
  openui: <><rect x="3" y="3" width="18" height="18" rx="4" /><path d="M3 9h18m-9 0v12m-5-6h1m8 0h1m-9-9h.1m3 0h.1" /></>,
  archify: <><rect x="8" y="2" width="8" height="5" rx="1.4" /><rect x="2" y="16" width="7" height="6" rx="1.4" /><rect x="15" y="16" width="7" height="6" rx="1.4" /><path d="M12 7v5m-7 4v-4h14v4" /></>,
  GitHub: <path fill="currentColor" stroke="none" d="M12 1.5a10.5 10.5 0 0 0-3.3 20.47c.52.1.72-.23.72-.5v-1.96c-2.94.64-3.56-1.25-3.56-1.25-.48-1.21-1.17-1.54-1.17-1.54-.96-.66.08-.65.08-.65 1.06.07 1.62 1.09 1.62 1.09.94 1.61 2.47 1.14 3.07.88.1-.68.37-1.14.67-1.4-2.34-.27-4.8-1.17-4.8-5.19 0-1.14.41-2.07 1.09-2.8-.11-.27-.47-1.34.1-2.79 0 0 .89-.28 2.89 1.07A10 10 0 0 1 12 6.57c.89 0 1.78.12 2.63.35 2-1.35 2.88-1.07 2.88-1.07.57 1.45.21 2.52.1 2.79.68.73 1.08 1.66 1.08 2.8 0 4.03-2.46 4.92-4.81 5.19.38.32.71.97.71 1.95v2.89c0 .28.2.61.73.5A10.5 10.5 0 0 0 12 1.5Z" />,
  'Claude Code': <path d="M12 2v20M5 4l14 16M2 8l20 8M2 16l20-8M5 20 19 4M4 12h16" />,
  Codex: <><path d="M12 3c2.2-1.5 5-.5 6 1.6 2.8.1 4.3 2.4 3.9 4.6 1.3 2.4.5 4.8-1.8 6.3-.1 2.7-2.2 4.8-4.8 4.6-2.2 1.8-4.9 1.5-6.7-.5-2.8.1-4.8-1.9-4.8-4.5-2.2-1.6-2.8-4.1-1.4-6.4-.1-2.4 1.8-4.3 4.2-4.5C7.8 2 10.3 1.8 12 3Z" /><path d="m8 9 3 3-3 3m5 0h4" /></>,
  Grok: <path d="M4 19 20 4l-6 16-4-5-6-1L18 4" />,
  Antigravity: <path d="m3 19 6.9-13.5a2.3 2.3 0 0 1 4.2 0L21 19M7 14c3 3 7 3 10 0" />,
  OpenCode: <><path d="M17 3H7a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3v-6h-7" /><path d="M8 17h3" /></>,
  Cursor: <><path d="M3 7 12 2l9 5v10l-9 5-9-5V7Zm0 0 9 5 9-5m-9 5v10" /><path fill="currentColor" d="m3 7 9 5v10l-9-5Z" /></>,
  Slack: <path strokeWidth="3.4" d="M8 3v5M3 8h.5M3 12h5m4-9v.5m0 4.5h5m4 0h.5M16 3v.5M16 12h5m0 4h-.5M16 16v5m-4 0v-.5M8 21v-.5M12 16H7m-3 0h-.5" />,
  Linear: <path d="M3.1 12.1A9 9 0 1 1 12 21M3.5 9.4l11 11M4 14l6 6m-7-3 4 4" />,
  Copilot: <><path d="M3 10a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v7H3v-7Z" /><path d="M7 6V4m10 2V4M8 12v1m8-1v1M2 17v2h20v-2" /></>,
  macOS: <path d="M12 5c.3-2.3 2.1-3.4 4-3.8-.1 2-1.8 3.6-4 3.8Zm.1 3c4-3 7-1 8.3.8-3.6 2.3-2.8 6.2-.1 7.5-.9 2-2.4 5.3-4.7 5.5-1.5 0-2.5-1.1-3.9-1.1s-2.4 1.1-3.9 1.1C5 21.7 2.3 16 2.5 12.2c.2-4.6 4.3-6.8 7-5.1 1 .6 2 1.1 2.6.9Z" />,
  Apple: <path d="M12 5c.3-2.3 2.1-3.4 4-3.8-.1 2-1.8 3.6-4 3.8Zm.1 3c4-3 7-1 8.3.8-3.6 2.3-2.8 6.2-.1 7.5-.9 2-2.4 5.3-4.7 5.5-1.5 0-2.5-1.1-3.9-1.1s-2.4 1.1-3.9 1.1C5 21.7 2.3 16 2.5 12.2c.2-4.6 4.3-6.8 7-5.1 1 .6 2 1.1 2.6.9Z" />,
  Windows: <path d="m3 5 18-2v18L3 19V5Zm0 7h18M11 4v16" />,
  Linux: <><path d="M6 13V8a6 6 0 0 1 12 0v5l3 6-5 2-4-2-4 2-5-2 3-6Z" /><path d="M9 9v.2m6-.2v.2m-5 3 2 2 2-2" /></>,
  laptop: <><path d="M4 5h16v12H4zM4 17l-2 3h20l-2-3" /><path d="M9 10l2 2-2 2m4 0h3" /></>,
  cloud: <path d="M6 18a4 4 0 1 1 .4-8 6 6 0 0 1 11.7.7 3.7 3.7 0 1 1 .2 7.3H6Z" />,
  phone: <><rect x="6" y="2" width="12" height="20" rx="3" /><path d="M10 18h4m-4-8 2 2 3-4" /></>,
  file: <><path d="M5 2h9l5 5v15H5zM14 2v6h5M8 12h8m-8 4h8" /></>,
  board: <><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M3 9h18m-11 0v11m4-7h4m-4 3h4" /></>,
  server: <><rect x="3" y="4" width="18" height="7" rx="2"/><rect x="3" y="13" width="18" height="7" rx="2"/><path d="M6 7.5h.1m-.1 9h.1M12 7.5h6m-6 9h6" /></>,
  chip: <><rect x="5" y="5" width="14" height="14" rx="2"/><rect x="9" y="9" width="6" height="6" rx="1"/><path d="M9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3" /></>,
  branching: <><circle cx="6" cy="5" r="2.5"/><circle cx="6" cy="19" r="2.5"/><circle cx="18" cy="5" r="2.5"/><path d="M6 8v8m12-8v2c0 4-5 5-12 5" /></>,
  chart: <><path d="M3 3v18h18M8 16v-4m5 4V7m5 9v-6" /></>,
  form: <><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 9h10M7 13h5m-5 4h8" /></>,
  Terminal: <><rect x="2.5" y="4" width="19" height="16" rx="3"/><path d="m6.5 9 3 3-3 3m6 0h5" /></>,
  Intel: <><circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8v.1" /></>,
  AMD: <path d="M8 3h13v13l-4-4V7h-5L8 3ZM3 8l4 4v5h5l4 4H3V8Z" />,
  NVIDIA: <><path d="M2 12c4-5 11-8 20-4-1 6-4 10-10 10-4 0-7-2-7-5 2-3 8-5 13-3-1 3-3 6-6 6-2 0-3-1-3-2s1-2 3-2" /></>,
  play: <path d="m8 4 12 8-12 8V4Z" />,
  link: <path d="m9 11 4-4 2-2a4 4 0 0 1 6 6l-3 3m-3-1-4 4-2 2a4 4 0 0 1-6-6l3-3" />,
  unsloth: <><rect x="3" y="3" width="18" height="18" rx="6" /><path d="M8 7.5V13a4 4 0 0 0 8 0V7.5" strokeWidth="2.8" /></>,
  sellbird: <path fill="currentColor" stroke="none" d="M2 4l8 3.5L22 3l-6.5 6.7L22 12l-8.7 2.6L9 21l-1.4-7.6L2 4Zm6.5 7.7 1 4.3 3-3.6 4.8-1.2-3.8-1.2-5 1.7Z" fillRule="evenodd" />,
  langbot: <><path d="M7 6h10a4 4 0 0 1 4 4v4a4 4 0 0 1-4 4h-5l-5 3v-3a4 4 0 0 1-4-4v-4a4 4 0 0 1 4-4Zm5 0V3" /><circle cx="9" cy="12" r="1.25" fill="currentColor" stroke="none" /><circle cx="15" cy="12" r="1.25" fill="currentColor" stroke="none" /></>,
  fframes: <><rect x="2.5" y="6.5" width="15" height="14" rx="2" /><path d="M6.5 6.5v-1a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-2" /><path fill="currentColor" stroke="none" d="M7 10l4 3.5L7 17v-7Zm4.5 0 4 3.5-4 3.5v-7Z" /></>,
  feishu: <><path fill="currentColor" stroke="none" d="M2 3l11 1-4 5-7-6Zm1 8 7 1 12-8-6 14-7 3-6-10Z" /><path d="M10 12l5 2" /></>,
  dingtalk: <path fill="currentColor" stroke="none" d="M2 4l20 5-4 4h2l-8 8 2-6h-3l1-3-6-3-4-5Z" />,
  wecom: <><path d="M14.8 5.7a7 7 0 0 0-4.6-1.6C6 4.1 3 6.6 3 9.7c0 1.4.6 2.6 1.8 3.6L4 16l3-1.5 1.7.4m10.6 2.4 1 2.6-3-1.4c-.6.2-1.3.3-2 .3-3.1 0-5.6-2-5.6-4.6s2.5-4.6 5.6-4.6 5.7 2 5.7 4.6c0 1.2-.6 2.3-1.7 3.1Z" /><path d="M7.4 8.8h.1m3.6 0h.1m2.4 5.1h.1m3.5 0h.1" strokeWidth="2.2" /></>,
  qq: <><path d="M7.2 9a4.8 4.8 0 0 1 9.6 0v2.1c2.1 1.7 3.5 4.5 3.5 6l-2.8-1.2c.1 1-.1 1.8-.7 2.4l2.3 2.2H4.9l2.3-2.2c-.6-.6-.8-1.4-.7-2.4l-2.8 1.2c0-1.5 1.4-4.3 3.5-6V9Z" /><path d="M9.5 8.5h.1m4.8 0h.1M10 11h4" /></>,
  discord: <><path d="M8 5.5 5 6.6a21 21 0 0 0-2.6 10l4.7 2.1 1.4-2m7.5-11.2 3 1.1a21 21 0 0 1 2.6 10l-4.7 2.1-1.4-2M7.5 7.8a14 14 0 0 1 9 0M7 15.5a12 12 0 0 0 10 0" /><ellipse cx="8.9" cy="12.6" rx="1.4" ry="1.7" fill="currentColor" stroke="none" /><ellipse cx="15.1" cy="12.6" rx="1.4" ry="1.7" fill="currentColor" stroke="none" /></>,
  telegram: <path fill="currentColor" stroke="none" d="M2.2 10.7 21 3.4c.6-.2 1.1.3.9.9l-3.1 15.5c-.1.8-.7 1-1.4.6l-5.1-3.8-2.5 2.4c-.3.3-.8.1-.8-.4l.4-5.5L19 6.3l-11.6 6Z" />,
  rust: <><circle cx="12" cy="12" r="8.6" /><path d="M12 1.5v2m0 17v2M1.5 12h2m17 0h2M4.6 4.6 6 6m12 12 1.4 1.4m0-14.8L18 6M6 18l-1.4 1.4M9 16V8h3.5a2 2 0 0 1 0 4H9m3 0 3.2 4" /></>,
  gpu: <><rect x="4" y="6" width="17" height="12" rx="2" /><path d="M4 4H2v15m5-1v2h7v-2m3-8h1m-1 4h1" /><circle cx="10.5" cy="12" r="3.2" /><path d="M9.2 12h2.6m-1.3-1.3v2.6" /></>,
  mcp: <><path d="m4 12.5 8-8a2.8 2.8 0 0 1 4 4l-6 6a1.4 1.4 0 0 0 2 2l6-6a2.8 2.8 0 0 1 4 4l-5.5 5.5" /><path d="m6.4 14.9 6.4-6.4" /></>,
};

export const BrandLogo = ({name, size = 32}: {name: string; size?: number}) => (
  <svg viewBox="0 0 24 24" style={base(size)}
    aria-hidden fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
    {marks[name] ?? (name === 'slack' ? marks.Slack : marks.chip)}
  </svg>
);

const numberFormat = new Intl.NumberFormat('en-US');
export const numberLabel = (value: number) => numberFormat.format(value);
