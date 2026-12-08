import { COLORS, alpha } from '../../../theme';
import { SHADOW_CARD, TactileCard } from '../../../lib/tactile';
import { centered, DISC } from '../layout';

export const DialFace = ({ degrees }: { degrees: number }) => (
  <TactileCard radius={DISC} style={{ ...centered(DISC), borderWidth: 0,
    boxShadow: `0 7px 0 ${COLORS.canvas}, ${SHADOW_CARD}` }}>
    <svg width={DISC} height={DISC} viewBox="-380 -380 760 760" style={{rotate: `${degrees}deg`}}>
      <circle r="364" fill="none" stroke={COLORS.canvas} strokeWidth="2" />
      {Array.from({length: 120}, (_, i) => {
        const theta = i * Math.PI / 60;
        const inner = i % 10 === 0 ? 331 : i % 5 === 0 ? 339 : 347;
        return <line key={i} x1={inner * Math.sin(theta)} y1={inner * Math.cos(theta)}
          x2={356 * Math.sin(theta)} y2={356 * Math.cos(theta)}
          stroke={alpha(COLORS.ink, .14)} strokeWidth={i % 5 === 0 ? 3 : 2} />;
      })}
      <circle r="211" fill={COLORS.canvas} stroke={alpha(COLORS.ink,.07)} strokeWidth="2" />
      <circle r="199" fill={COLORS.paper} />
      <circle r="175" fill="none" stroke={COLORS.canvas} strokeWidth="7" strokeDasharray="111 164" strokeLinecap="round" />
      {[45,135,225,315].map((angle) => {
        const x = 264 * Math.cos(angle * Math.PI / 180);
        const y = 264 * Math.sin(angle * Math.PI / 180);
        return <g key={angle}><circle cx={x} cy={y} r="9" fill={COLORS.canvas} />
          <path d={`M${x-3} ${y+3}l6 -6`} stroke={alpha(COLORS.ink,.28)} strokeWidth="2.4" strokeLinecap="round"/></g>;
      })}
    </svg>
  </TactileCard>
);
