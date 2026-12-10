import { alpha } from '../engine/color';
import { clamp01 } from '../engine/springs';
import { COLORS, FONT_STACK, MONO_FONT_STACK, RADII } from '../styles/tactile-canvas/tokens';

type TerminalProps = {
  command: string;
  /** 分镜内的本地帧 */
  frame: number;
  width?: number;
};

const TYPE_START = 26;
const TYPE_FRAMES = 64;

/** 竖屏终端窗：一行安装命令逐字敲出，长命令自动换行。 */
export const Terminal = ({ command, frame, width = 888 }: TerminalProps) => {
  const typed = clamp01((frame - TYPE_START) / TYPE_FRAMES);
  const visible = Math.floor(typed * command.length);
  const done = typed >= 1;
  const active = frame >= TYPE_START && !done;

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
          height: 62,
          padding: '0 26px',
          display: 'flex',
          alignItems: 'center',
          gap: 13,
          borderBottom: `1px solid ${alpha(COLORS.paper, 0.12)}`,
        }}
      >
        {[COLORS.accent, alpha(COLORS.paper, 0.3), alpha(COLORS.paper, 0.3)].map((color, i) => (
          <span
            key={i}
            style={{ width: 14, height: 14, borderRadius: 999, backgroundColor: color, display: 'inline-block' }}
          />
        ))}
        <span
          style={{
            marginLeft: 10,
            fontFamily: MONO_FONT_STACK,
            fontSize: 18,
            letterSpacing: '0.08em',
            color: alpha(COLORS.paper, 0.42),
          }}
        >
          bash — install
        </span>
      </div>

      <div style={{ padding: '34px 34px 36px' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16 }}>
          <span
            style={{
              fontFamily: MONO_FONT_STACK,
              fontSize: 26,
              fontWeight: 700,
              color: COLORS.accent,
              lineHeight: 1.45,
            }}
          >
            $
          </span>
          <span
            style={{
              fontFamily: MONO_FONT_STACK,
              fontSize: 24,
              fontWeight: 500,
              lineHeight: 1.5,
              color: COLORS.paper,
              wordBreak: 'break-all',
              whiteSpace: 'pre-wrap',
            }}
          >
            {command.slice(0, visible)}
            {active && (
              <span
                style={{
                  display: 'inline-block',
                  width: 13,
                  height: 26,
                  marginLeft: 2,
                  verticalAlign: 'text-bottom',
                  backgroundColor:
                    Math.floor(frame / 10) % 2 === 0 ? COLORS.accent : 'transparent',
                }}
              />
            )}
          </span>
        </div>

        <div
          style={{
            marginTop: 26,
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            fontFamily: MONO_FONT_STACK,
            fontSize: 20,
            color: alpha(COLORS.paper, 0.4),
            opacity: done ? 1 : 0,
          }}
        >
          <span style={{ color: COLORS.accent }}>✓</span>
          installed
        </div>
      </div>
    </div>
  );
};
