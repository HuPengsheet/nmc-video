import { useCurrentFrame, useVideoConfig } from 'remotion';
import { Stage } from '../../lib/Stage';
import { sampleCamera } from '../../lib/camera';
import {
  StickerTag,
  TactileCard,
  popSpring,
  SPRING_SNAP,
} from '../../lib/tactile';
import { COLORS, alpha } from '../../theme';
import { Graphic } from '../comparison/objects';
import type { PartToWholeProps } from './schema';
import { buildTimeline } from './timeline';
import { assembly, scatter, tray } from './layout';

export function PartToWhole(props: PartToWholeProps & { trayVariant?: 'paper' | 'ink' }) {
  const frame = useCurrentFrame(),
    { fps } = useVideoConfig();
  const { shots, cues } = buildTimeline(props),
    n = props.parts.length;
  const at = cues[n + 1].arrive,
    rooms = assembly(props.parts);
  const pop = (delay: number) => popSpring(frame, delay, fps);
  const lead = props.parts.findIndex(
    (p) => p.weight === Math.max(...props.parts.map((item) => item.weight)),
  );
  return (
    <Stage camera={sampleCamera(frame, shots)} grid={34} gridAlpha={0.1}>
      <TactileCard
        variant={props.trayVariant}
        scaleValue={pop(at - 6)}
        radius={40}
        style={{
          position: 'absolute',
          left: tray.x,
          top: tray.y,
          width: tray.w,
          height: tray.h,
          outline: props.trayVariant === 'ink' ? `7px solid ${COLORS.paper}` : undefined,
        }}
      >
        <span />
      </TactileCard>
      {props.parts.map((part, i) => {
        const room = rooms[i],
          from = scatter(i, n),
          entry = pop(i * 4);
        const focus = pop(cues[i + 1].arrive) - pop(cues[i + 1].arrive + 14);
        const snap = popSpring(frame, at + i * 2, fps, SPRING_SNAP);
        const mix = (a: number, b: number) => a + (b - a) * snap;
        const w = mix(315, room.w),
          h = mix(222, room.h);
        const angle = [-7, 5, -4, 6, -5][i],
          dark = i % 3 !== 1;
        const flash = Math.max(0, Math.min(1, pop(at + 12) - pop(at + 36)));
        return (
          <TactileCard
            key={i}
            sharedId={`assembly-part-${i}`}
            variant={dark ? 'ink' : 'paper'}
            radius={27}
            scaleValue={entry * (1 + 0.09 * focus)}
            rotateDeg={mix(angle + 11 * (1 - entry), 0)}
            style={{
              position: 'absolute',
              left: mix(from.x - 157.5, room.x),
              top: mix(from.y - 111 + 38 * (1 - entry), room.y),
              width: w,
              height: h,
              border: `7px solid ${COLORS.paper}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexDirection: 'column',
              gap: 10,
              backgroundColor: dark ? COLORS.ink : COLORS.canvas,
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background: COLORS.accent,
                opacity: lead === i ? flash : 0,
              }}
            />
            <span
              style={{
                position: 'absolute',
                left: 16,
                top: 12,
                fontSize: 18,
                fontWeight: 800,
                color: alpha(dark ? COLORS.paper : COLORS.ink, 0.53),
              }}
            >
              {String(i + 1).padStart(2, '0')}
            </span>
            <div
              style={{
                position: 'relative',
                display: 'flex',
                scale: `${1 + focus * 0.08}`,
              }}
            >
              <Graphic
                kind={
                  (['chip', 'window', 'nodes', 'layers', 'stack'] as const)[i]
                }
                size={99}
                dark={dark}
              />
            </div>
            <strong style={{ position: 'relative', fontSize: 32 }}>
              {part.title}
            </strong>
          </TactileCard>
        );
      })}
      <div
        style={{
          position: 'absolute',
          left: tray.x,
          top: tray.y - 35,
          width: tray.w,
          textAlign: 'center',
        }}
      >
        <StickerTag sharedId="assembly-whole-hub"
          fontSize={35}
          rotateDeg={-5 + 12 * (1 - pop(at + 25))}
          scaleValue={pop(at + 25)}
        >
          {props.whole}
        </StickerTag>
      </div>
    </Stage>
  );
}
