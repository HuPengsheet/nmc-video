import { useCurrentFrame, useVideoConfig } from 'remotion';
import { alpha } from '../engine/color';
import { enter } from '../engine/springs';
import { Kicker, StickerTag } from '../styles/tactile-canvas/primitives';
import { COLORS, FONT_STACK, MONO_FONT_STACK } from '../styles/tactile-canvas/tokens';
import type { GithubProjectIntroProps } from '../schema';

type HookProps = Pick<GithubProjectIntroProps, 'hook' | 'repo'>;

const SAFE_X = 96;

/** 01 开场：冲突句 + 两条容量条，模型条直接冲出画面。 */
export const HookScene = ({ hook, repo }: HookProps) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const titleIn = enter(frame + 8, 0, fps);
  const subIn = enter(frame + 8, 12, fps);
  const gpuBar = enter(frame + 8, 26, fps);
  const modelBar = enter(frame + 8, 38, fps);
  const stickerIn = enter(frame + 8, 62, fps);
  const nameIn = enter(frame + 8, 40, fps);

  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <div style={{ position: 'absolute', left: SAFE_X, top: 210 }}>
        <Kicker>{hook.kicker}</Kicker>
      </div>

      <h1
        style={{
          position: 'absolute',
          left: SAFE_X,
          top: 340,
          margin: 0,
          width: 900,
          fontFamily: FONT_STACK,
          fontSize: 128,
          fontWeight: 800,
          lineHeight: 1.06,
          letterSpacing: '-0.055em',
          color: COLORS.ink,
          whiteSpace: 'pre-line',
          opacity: titleIn,
          translate: `0 ${(1 - titleIn) * 40}px`,
        }}
      >
        {hook.headline}
      </h1>

      <p
        style={{
          position: 'absolute',
          left: SAFE_X,
          top: 690,
          margin: 0,
          fontFamily: FONT_STACK,
          fontSize: 34,
          fontWeight: 500,
          color: alpha(COLORS.ink, 0.6),
          opacity: subIn,
          translate: `0 ${(1 - subIn) * 20}px`,
        }}
      >
        {hook.subline}
      </p>

      {/* 容量对比：显存条 vs 模型条 */}
      <div style={{ position: 'absolute', left: SAFE_X, top: 900, width: 888 }}>
        <div
          style={{
            fontFamily: MONO_FONT_STACK,
            fontSize: 19,
            fontWeight: 600,
            letterSpacing: '0.16em',
            color: alpha(COLORS.ink, 0.42),
            marginBottom: 14,
          }}
        >
          显存
        </div>
        <div
          style={{
            width: 420 * gpuBar,
            height: 92,
            borderRadius: 22,
            backgroundColor: COLORS.ink,
            display: 'flex',
            alignItems: 'center',
            paddingLeft: 28,
            boxSizing: 'border-box',
            overflow: 'hidden',
            opacity: gpuBar,
          }}
        >
          <span
            style={{
              fontFamily: FONT_STACK,
              fontSize: 30,
              fontWeight: 700,
              color: COLORS.paper,
              whiteSpace: 'nowrap',
            }}
          >
            GPU 能装的
          </span>
        </div>

        <div
          style={{
            marginTop: 40,
            fontFamily: MONO_FONT_STACK,
            fontSize: 19,
            fontWeight: 600,
            letterSpacing: '0.16em',
            color: alpha(COLORS.ink, 0.42),
            marginBottom: 14,
          }}
        >
          一个完整的大模型
        </div>
        <div
          style={{
            width: 1120 * modelBar,
            height: 92,
            borderRadius: 22,
            backgroundColor: COLORS.paper,
            border: `4px solid ${COLORS.accent}`,
            display: 'flex',
            alignItems: 'center',
            paddingLeft: 28,
            boxSizing: 'border-box',
            overflow: 'hidden',
            opacity: modelBar,
          }}
        >
          <span
            style={{
              fontFamily: FONT_STACK,
              fontSize: 30,
              fontWeight: 700,
              color: COLORS.ink,
              whiteSpace: 'nowrap',
            }}
          >
            放不下
          </span>
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          left: 720,
          top: 1060,
          opacity: stickerIn,
          scale: String(0.6 + stickerIn * 0.4),
          rotate: `${(1 - stickerIn) * -14 - 5}deg`,
        }}
      >
        <StickerTag fontSize={30} variant="accent">
          装不下
        </StickerTag>
      </div>

      <div
        style={{
          position: 'absolute',
          left: SAFE_X,
          top: 1330,
          opacity: nameIn,
          translate: `0 ${(1 - nameIn) * 30}px`,
        }}
      >
        <div
          style={{
            fontFamily: MONO_FONT_STACK,
            fontSize: 18,
            fontWeight: 600,
            letterSpacing: '0.12em',
            color: alpha(COLORS.ink, 0.42),
            marginBottom: 12,
          }}
        >
          {repo.owner}/{repo.name}
        </div>
        <StickerTag fontSize={48} variant="ink" rotateDeg={-1.2}>
          <span style={{ fontFamily: MONO_FONT_STACK, fontSize: 48, letterSpacing: '-0.02em' }}>
            {repo.name}
          </span>
        </StickerTag>
      </div>

      <div
        style={{
          position: 'absolute',
          left: SAFE_X,
          bottom: 380,
          fontFamily: MONO_FONT_STACK,
          fontSize: 19,
          fontWeight: 500,
          letterSpacing: '0.1em',
          color: alpha(COLORS.ink, 0.36),
          opacity: subIn,
        }}
      >
        开源 · 本地 · 离线
      </div>
    </div>
  );
};
