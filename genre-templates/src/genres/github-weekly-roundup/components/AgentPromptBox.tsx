import { useCurrentFrame } from 'remotion';
import type { ShotOf } from '../schema';
import { alpha } from '../engine/color';
import { ramp, row } from '../scenes/SceneKit';
import { BrandLogo } from '../styles/tactile-canvas/icons';
import { Panel } from '../styles/tactile-canvas/primitives';
import { COLORS, MONO_FONT_STACK } from '../styles/tactile-canvas/tokens';

type Install = ShotOf<'project-install'>;
export const AgentPromptBox = ({ shot, compact }: { shot: Install; compact: boolean }) => {
  const f = useCurrentFrame();
  const dark = shot.terminal,
    ink = dark ? COLORS.paper : COLORS.ink;
  const blocks: NonNullable<Install['blocks']> = shot.blocks ?? [
    { code: shot.command, prompt: dark ? '$' : undefined },
  ];
  const active = blocks.reduce((prev, b, i) => (f >= (b.revealAtFrame ?? Infinity) ? i : prev), -1);
  const finish = Math.max(24, Math.min(72, Math.floor(shot.frames * 0.55)));
  return (
    <Panel
      variant={dark ? 'ink' : 'paper'}
      style={{
        width: '100%',
        height: compact ? 424 : 360,
        border: '6px solid ' + COLORS.paper,
        padding: '8px 26px',
      }}
    >
      <div
        style={{
          ...row,
          gap: 12,
          height: 56,
          fontWeight: 780,
          fontSize: 23,
          borderBottom: '1px solid ' + alpha(ink, 0.18),
        }}
      >
        <BrandLogo name={shot.headerIcon ?? (dark ? 'Terminal' : 'chip')} size={26} />
        {shot.headerLabel ?? (dark ? '终端' : '编程助手')}
      </div>
      <div style={{ display: 'grid', alignContent: 'center', gap: 14, height: compact ? 276 : 212 }}>
        {blocks.map((b, i) => {
          const letters = [...b.code];
          const count = Math.floor(ramp(f, 10, finish - 10) * letters.length);
          const caret = count < letters.length;
          return (
            <div
              key={i}
              style={{
                display: 'grid',
                alignContent: 'center',
                gap: 8,
                minHeight: blocks.length > 1 ? 118 : 144,
                padding: '10px 20px',
                boxSizing: 'border-box',
                background: alpha(ink, 0.055),
                borderRadius: 18,
                border:
                  '3px solid ' +
                  (i === active && f < (shot.noteAt ?? Infinity) ? COLORS.accent : alpha(ink, 0.11)),
              }}
            >
              {b.badge && <div style={{ fontSize: 19, fontWeight: 800, opacity: 0.82 }}>{b.badge}</div>}
              <div
                style={{
                  fontFamily: dark || shot.blocks ? MONO_FONT_STACK : undefined,
                  fontSize: compact ? 24 : 29,
                  fontWeight: 650,
                  fontVariantLigatures: 'none',
                  lineHeight: 1.48,
                  whiteSpace: 'pre-wrap',
                  overflowWrap: 'anywhere',
                }}
              >
                {b.prompt && <span style={{ color: COLORS.accent, marginRight: 12 }}>{b.prompt}</span>}
                {shot.promptCues ? (
                  shot.promptCues.map((c, j) => (
                    <span key={j} style={{ visibility: f >= c.revealAtFrame ? 'visible' : 'hidden' }}>
                      {c.text}
                    </span>
                  ))
                ) : (
                  <>
                    {letters.slice(0, count).join('')}
                    <span style={{ position: 'relative' }}>
                      {caret && (
                        <span
                          style={{
                            position: 'absolute',
                            color: COLORS.accent,
                            opacity: f % 16 < 10 ? 1 : 0.4,
                          }}
                        >
                          ▎
                        </span>
                      )}
                      <span style={{ visibility: 'hidden' }}>{letters.slice(count).join('')}</span>
                    </span>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>
      <div
        style={{
          ...row,
          height: 64,
          fontSize: 22,
          fontWeight: 650,
          opacity: shot.response ? ramp(f, 94, 14) : 0.84,
          color: shot.noteAt !== undefined && f >= shot.noteAt ? COLORS.accent : ink,
        }}
      >
        {shot.response ?? shot.note}
      </div>
    </Panel>
  );
};
