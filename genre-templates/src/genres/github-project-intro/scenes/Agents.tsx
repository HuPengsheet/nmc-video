import { interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { alpha } from '../engine/color';
import { enter, SCENE_PREROLL } from '../engine/springs';
import { Kicker, StickerTag } from '../styles/tactile-canvas/primitives';
import { COLORS, FONT_STACK, MONO_FONT_STACK, SHADOWS } from '../styles/tactile-canvas/tokens';
import type { GithubProjectIntroProps } from '../schema';

type AgentsProps = Pick<GithubProjectIntroProps, 'capabilities'>;

const SAFE_X = 96;

const NODE = { x: 350, y: 760, w: 380, h: 190 };

const CHIPS = [
  { x: 72, y: 580, fromX: -120, fromY: 0, delay: 12 },
  { x: 700, y: 700, fromX: 140, fromY: 0, delay: 24 },
  { x: 150, y: 1090, fromX: 0, fromY: 120, delay: 36 },
] as const;

/** 05 能力三：Agent 贴纸飞入并接上主节点。 */
export const AgentsScene = ({ capabilities }: AgentsProps) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame + SCENE_PREROLL;
  const cap = capabilities[2];

  const headIn = enter(t, 2, fps);
  const nodeIn = enter(t, 8, fps);
  const captionIn = enter(t, 74, fps);
  const doneIn = enter(t, 58, fps);
  const lineProgress = interpolate(t, [46, 66], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <div style={{ position: 'absolute', left: SAFE_X, top: 210 }}>
        <Kicker>03 · 接入</Kicker>
      </div>

      <h2
        style={{
          position: 'absolute',
          left: SAFE_X,
          top: 300,
          margin: 0,
          fontFamily: FONT_STACK,
          fontSize: 92,
          fontWeight: 800,
          letterSpacing: '-0.05em',
          lineHeight: 1.1,
          color: COLORS.ink,
          opacity: headIn,
          translate: `0 ${(1 - headIn) * 30}px`,
        }}
      >
        {cap.title}
      </h2>

      <p
        style={{
          position: 'absolute',
          left: SAFE_X,
          top: 430,
          margin: 0,
          fontFamily: FONT_STACK,
          fontSize: 32,
          fontWeight: 500,
          color: alpha(COLORS.ink, 0.58),
          opacity: headIn,
        }}
      >
        {cap.desc}
      </p>

      <svg
        width={1080}
        height={1920}
        style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
      >
        <line
          x1={332}
          y1={630}
          x2={NODE.x + 20}
          y2={NODE.y + 40}
          stroke={alpha(COLORS.ink, 0.22)}
          strokeWidth={3}
          strokeLinecap="round"
          strokeDasharray={420}
          strokeDashoffset={(1 - lineProgress) * 420}
        />
        <line
          x1={700}
          y1={745}
          x2={NODE.x + NODE.w - 20}
          y2={NODE.y + 40}
          stroke={alpha(COLORS.ink, 0.22)}
          strokeWidth={3}
          strokeLinecap="round"
          strokeDasharray={420}
          strokeDashoffset={(1 - lineProgress) * 420}
        />
        <line
          x1={310}
          y1={1090}
          x2={NODE.x + 90}
          y2={NODE.y + NODE.h}
          stroke={alpha(COLORS.ink, 0.22)}
          strokeWidth={3}
          strokeLinecap="round"
          strokeDasharray={420}
          strokeDashoffset={(1 - lineProgress) * 420}
        />
      </svg>

      <div
        style={{
          position: 'absolute',
          left: NODE.x,
          top: NODE.y,
          width: NODE.w,
          height: NODE.h,
          borderRadius: 30,
          backgroundColor: COLORS.ink,
          border: `6px solid ${COLORS.paper}`,
          boxShadow: SHADOWS.tile,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8,
          opacity: nodeIn,
          scale: String(0.8 + nodeIn * 0.2),
        }}
      >
        <span
          style={{
            fontFamily: MONO_FONT_STACK,
            fontSize: 36,
            fontWeight: 700,
            letterSpacing: '-0.02em',
            color: COLORS.paper,
          }}
        >
          magnitude
        </span>
        <span
          style={{
            fontFamily: FONT_STACK,
            fontSize: 20,
            fontWeight: 500,
            color: alpha(COLORS.paper, 0.5),
          }}
        >
          本地推理服务
        </span>
      </div>

      {CHIPS.map((chip, i) => {
        const appear = enter(t, chip.delay, fps);
        return (
          <div
            key={cap.lines[i]}
            style={{
              position: 'absolute',
              left: chip.x,
              top: chip.y,
              padding: "18px 30px",
              minWidth: 260,
              justifyContent: "center",
              borderRadius: 999,
              backgroundColor: COLORS.paper,
              border: `2px solid ${alpha(COLORS.ink, 0.12)}`,
              boxShadow: SHADOWS.sticker,
              fontFamily: FONT_STACK,
              fontSize: 30,
              fontWeight: 700,
              letterSpacing: "-0.02em",
              color: COLORS.ink,
              whiteSpace: 'nowrap',
              opacity: appear,
              translate: `${(1 - appear) * chip.fromX}px ${(1 - appear) * chip.fromY}px`,
              rotate: `${(1 - appear) * (i === 1 ? 6 : -6)}deg`,
            }}
          >
            {cap.lines[i]}
          </div>
        );
      })}

      <div
        style={{
          position: 'absolute',
          left: 640,
          top: 912,
          opacity: doneIn,
          scale: String(0.6 + doneIn * 0.4),
          rotate: `${(1 - doneIn) * 12 + 4}deg`,
        }}
      >
        <StickerTag fontSize={24} variant="accent">
          已连接
        </StickerTag>
      </div>

      <div
        style={{
          position: 'absolute',
          left: SAFE_X,
          top: 1330,
          width: 820,
          fontFamily: FONT_STACK,
          fontSize: 26,
          fontWeight: 500,
          lineHeight: 1.5,
          color: alpha(COLORS.ink, 0.52),
          opacity: captionIn,
        }}
      >
        其余 Agent 走 OpenAI 兼容接口，不用改代码。
      </div>
    </div>
  );
};
