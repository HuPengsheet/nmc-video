import { useCurrentFrame, useVideoConfig } from 'remotion';
import { Stage } from '../../lib/Stage';
import { popSpring, SHADOW_TILE, StickerTag } from '../../lib/tactile';
import { COLORS, FONT_STACK } from '../../theme';

export function OpeningHook() {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const beat = Math.min(3, Math.floor(f / 12));
  const hero = f >= 48;
  const pop = popSpring(f, hero ? 48 : beat * 12 - 2, fps);
  return (
    <Stage camera={{ x: 960, y: 540, zoom: 1 }} grid={44} gridAlpha={0.11}>
      <div
        style={{
          position: 'absolute',
          width: 1920,
          top: 350,
          display: 'grid',
          justifyItems: 'center',
          fontFamily: FONT_STACK,
        }}
      >
        <div
          style={{
            padding: hero ? '42px 84px' : '34px 72px',
            borderRadius: 44,
            border: `10px solid ${COLORS.paper}`,
            background: COLORS.ink,
            boxShadow: SHADOW_TILE,
            color: COLORS.paper,
            fontSize: hero ? 98 : 84,
            fontWeight: 900,
            scale: 0.64 + 0.36 * pop,
            translate: `${hero ? 0 : (beat - 1.5) * 145}px ${(1 - pop) * 34}px`,
            rotate: `${hero ? -2 : beat % 2 ? 3 : -3}deg`,
          }}
        >
          {!hero && (
            <span
              style={{ fontSize: 36, color: COLORS.accent, marginRight: 30 }}
            >
              0{beat + 1}
            </span>
          )}
          {hero
            ? '用 AI 剪辑视频'
            : ['删停顿', '加动效', '画动画', '磨开头'][beat]}
        </div>
        {hero && (
          <div
            style={{
              marginTop: -5,
              marginLeft: 240,
              scale: popSpring(f, 58, fps),
            }}
          >
            <StickerTag fontSize={37} rotateDeg={3}>
              一人做出团队级后期质感
            </StickerTag>
          </div>
        )}
        <div style={{ display: 'flex', gap: 12, marginTop: 40 }}>
          {[0, 1, 2, 3].map((i) => (
            <i
              key={i}
              style={{
                width: 12,
                height: 12,
                borderRadius: 8,
                background: i === beat ? COLORS.accent : COLORS.ink,
                opacity: i === beat ? 1 : 0.25,
              }}
            />
          ))}
        </div>
      </div>
    </Stage>
  );
}
