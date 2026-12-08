import { AppTile } from '../../../lib/tactile';
import { COLORS, alpha } from '../../../theme';
import { TILE } from '../layout';

const paths = [
  'M8 44a24 24 0 1 1 48 0 M32 42l13-19 M13 31l5 2 M26 17l1 5 M50 34l-5 1',
  'M9 24v-9a5 5 0 0 1 5-5h10 M40 10h10a5 5 0 0 1 5 5v9 M55 40v10a5 5 0 0 1-5 5H40 M24 55H14a5 5 0 0 1-5-5V40 M44 32a12 12 0 1 1-24 0 12 12 0 1 1 24 0',
  'M6 29l26-16 26 16-26 16z M8 40l24 14 24-14',
  'M39 18c0 5-7 8-16 8S7 23 7 18s7-8 16-8 16 3 16 8z M7 18v17c0 5 7 8 16 8 M7 27c0 5 7 8 16 8 M39 18v7 M57 35c0 5-7 8-16 8s-16-3-16-8 7-8 16-8 16 3 16 8z M25 35v11c0 5 7 8 16 8s16-3 16-8V35',
  'M9 47V33h9v14z M27 47V24h9v23z M45 47V12h9v35z',
  'M12 32l13 14 27-30',
];

export const Medallion = ({index, title, active, scale}: {
  index: number; title: string; active: boolean; scale: number;
}) => (
  <AppTile size={TILE} variant={active ? 'accent' : 'ink'} badge={String(index + 1).padStart(2, '0')}
    scaleValue={scale} style={{flexDirection:'column', paddingTop:14, gap:5}}>
    <svg width="61" height="61" viewBox="0 0 64 64" fill="none" stroke={COLORS.paper}
      strokeWidth="4.3" strokeLinecap="round" strokeLinejoin="round">
      <path d={paths[index]} />
      {index < 2 && <circle cx="32" cy={index === 0 ? 42 : 32} r="4" fill={active ? COLORS.paper : COLORS.accent} stroke="none"/>}
    </svg>
    <div style={{maxWidth:'92%', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap',
      fontSize:Math.max(19, Math.min(32, 122 / Math.max(1, Array.from(title).length))), lineHeight:1.16,
      textShadow:`0 1px 2px ${alpha(COLORS.ink,.1)}`}}>{title}</div>
  </AppTile>
);
