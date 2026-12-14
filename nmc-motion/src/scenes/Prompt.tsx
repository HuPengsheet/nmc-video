import { ease, progress } from '../actions/progress';
import { Workspace } from '../primitives/Workspace';
import { useStyle } from '../styles/context';
import type { Beat } from '../timeline/direct';

export function Prompt({ beats, frame }: { beats: Beat[]; frame: number }) {
  const { palette: p, radii, shadows } = useStyle();
  const lines = beats.filter((b) => b.action === 'append' && b.cue <= frame);
  const sent = ease(
    progress(
      frame,
      beats.find((b) => b.action === 'send'),
    ),
  );
  return (
    <Workspace zoom={1.08 - sent * 0.08}>
      <div style={{ position: 'absolute', left: 72, top: 46, fontSize: 38, fontWeight: 700 }}>
        新对话
      </div>
      <div
        style={{
          position: 'absolute',
          left: 72 + sent * 70,
          right: 72,
          top: 144 - sent * 36,
          borderRadius: radii.card,
          background: p.background,
          padding: '32px 44px',
          height: 382,
          fontSize: 46,
          lineHeight: '74px',
        }}
      >
        {lines.map((b, i) => (
          <div key={b.shotId}>
            {Array.from(b.text)
              .slice(0, Math.floor(progress(frame, b) * Array.from(b.text).length))
              .join('')}
            {i === lines.length - 1 && !sent && <span style={{ color: p.accent }}>|</span>}
          </div>
        ))}
      </div>
      <div
        style={{
          position: 'absolute',
          right: 72,
          bottom: 54,
          fontSize: 36,
          fontWeight: 700,
          background: sent > 0.5 ? p.foreground : p.accent,
          color: p.surface,
          borderRadius: 60,
          boxShadow: shadows.elevation3,
          padding: '16px 48px',
          scale: 1 - 0.13 * Math.sin(sent * Math.PI),
        }}
      >
        {sent > 0.5 ? '已发送 ✓' : '发送 ↑'}
      </div>
    </Workspace>
  );
}
