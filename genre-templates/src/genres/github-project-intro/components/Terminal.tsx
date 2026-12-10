import { alpha } from '../engine/color';
import { clamp01 } from '../engine/springs';
import { COLORS, FONT_STACK, MONO_FONT_STACK, RADII } from '../styles/tactile-canvas/tokens';

type TerminalStep = { command: string; note: string };

type TerminalProps = {
  steps: readonly TerminalStep[];
  /** 分镜内的本地帧 */
  frame: number;
  width?: number;
};

const LINE_START = 34;
const LINE_GAP = 96;
const TYPE_FRAMES = 52;

/** 终端窗口：命令逐字敲出，敲完打勾。 */
export const Terminal = ({ steps, frame, width = 1160 }: TerminalProps) => {
  return (
    <div
      style={{
        width,
        borderRadius: RADII.card,
        backgroundColor: COLORS.ink,
        border: `6px solid ${COLORS.paper}`,
        boxShadow: `0 26px 60px ${alpha(COLORS.ink, 0.24)}`,
        overflow: 'hidden',
        fontFamily: FONT_STACK,
      }}
    >
      <div
        style={{
          height: 66,
          padding: '0 28px',
          display: 'flex',
          alignItems: 'center',
          gap: 14,
          borderBottom: `1px solid ${alpha(COLORS.paper, 0.12)}`,
        }}
      >
        {[COLORS.accent, alpha(COLORS.paper, 0.32), alpha(COLORS.paper, 0.32)].map(
          (color, i) => (
            <span
              key={i}
              style={{
                width: 16,
                height: 16,
                borderRadius: 999,
                backgroundColor: color,
                display: 'inline-block',
              }}
            />
          ),
        )}
        <span
          style={{
            marginLeft: 12,
            fontFamily: MONO_FONT_STACK,
            fontSize: 20,
            fontWeight: 500,
            letterSpacing: '0.08em',
            color: alpha(COLORS.paper, 0.42),
          }}
        >
          bash — quickstart
        </span>
      </div>

      <div style={{ padding: '36px 40px 40px', display: 'flex', flexDirection: 'column', gap: 22 }}>
        {steps.map((step, i) => {
          const start = LINE_START + LINE_GAP * i;
          const typed = clamp01((frame - start) / TYPE_FRAMES);
          const visible = Math.floor(typed * step.command.length);
          const done = typed >= 1;
          const active = frame >= start && !done;
          return (
            <div
              key={step.command}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 18,
                minHeight: 44,
                opacity: frame >= start - 8 ? 1 : 0,
              }}
            >
              <span
                style={{
                  fontFamily: MONO_FONT_STACK,
                  fontSize: 30,
                  fontWeight: 700,
                  color: COLORS.accent,
                  lineHeight: 1,
                }}
              >
                $
              </span>
              <span
                style={{
                  fontFamily: MONO_FONT_STACK,
                  fontSize: 30,
                  fontWeight: 500,
                  color: COLORS.paper,
                  letterSpacing: '-0.01em',
                  whiteSpace: 'pre',
                }}
              >
                {step.command.slice(0, visible)}
              </span>
              {active && (
                <span
                  style={{
                    width: 16,
                    height: 32,
                    backgroundColor: Math.floor(frame / 12) % 2 === 0 ? COLORS.accent : 'transparent',
                    display: 'inline-block',
                  }}
                />
              )}
              {done && (
                <span
                  style={{
                    marginLeft: 6,
                    fontFamily: MONO_FONT_STACK,
                    fontSize: 22,
                    fontWeight: 600,
                    color: alpha(COLORS.paper, 0.4),
                  }}
                >
                  ✓
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
