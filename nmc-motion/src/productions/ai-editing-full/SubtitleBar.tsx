import { alpha, COLORS, FONT_STACK } from '../../theme';
export function SubtitleBar({ text }: { text: string }) {
  return (
    <div
      style={{
        position: 'absolute',
        inset: '924px 0 auto',
        height: 112,
        display: 'grid',
        placeItems: 'center',
      }}
    >
      <div
        style={{
          boxSizing: 'border-box',
          maxWidth: 1540,
          padding: '14px 32px',
          borderRadius: 18,
          border: `2px solid ${alpha(COLORS.paper, 0.16)}`,
          background: alpha(COLORS.ink, 0.92),
          color: COLORS.paper,
          boxShadow: `0 8px 24px ${alpha(COLORS.ink, 0.18)}`,
          fontFamily: FONT_STACK,
          fontWeight: 750,
          fontSize: 34,
          lineHeight: 1.16,
          textAlign: 'center',
        }}
      >
        {text}
      </div>
    </div>
  );
}
