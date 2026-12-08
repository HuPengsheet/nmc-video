import { SharedElement } from '../../lib/SharedElements';
import type {CSSProperties} from 'react';
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {Stage} from '../../lib/Stage';
import {
  SHADOW_TILE,
  SPRING_POP,
  SPRING_SNAP,
  StickerTag,
  TactileCard,
} from '../../lib/tactile';
import {alpha, COLORS, FONT_STACK} from '../../theme';
import {Clock, Spark, TaskArt, Waveform} from './illustrations';
import {BEATS, buildTimeline} from './timeline';
import type {WorkloadHandoverProps} from './schema';

const {ink, paper, accent, canvas} = COLORS;
const clamp = (v: number) => Math.max(0, Math.min(1, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const box = (
  left: number,
  top: number,
  width: number,
  height: number,
): CSSProperties => ({
  position: 'absolute',
  left,
  top,
  width,
  height,
  boxSizing: 'border-box',
});
const center: CSSProperties = {display: 'grid', placeItems: 'center'};
const panelShadow = `inset 0 -7px 3px ${alpha(ink, 0.09)}, 0 5px 0 ${alpha(ink, 0.11)}, ${SHADOW_TILE}`;
const recess = `inset 0 4px 7px ${alpha(ink, 0.22)}, 0 2px 0 ${paper}`;
const fit = (text: string, max: number, width: number) =>
  Math.min(
    max,
    width /
      [...text].reduce(
        (sum, c) => sum + (/[^\x00-\x7F]/.test(c) ? 1 : 0.72),
        0,
      ),
  );
const screw = (left: number, top: number) => (
  <span
    key={left + ',' + top}
    style={{
      ...box(left, top, 12, 12),
      ...center,
      borderRadius: 8,
      background: canvas,
      boxShadow: recess,
    }}
  >
    <i
      style={{
        width: 7,
        height: 2,
        background: alpha(ink, 0.45),
        rotate: '-35deg',
      }}
    />
  </span>
);

export const WorkloadHandover = (props: WorkloadHandoverProps & { cleanLabels?: boolean }) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const {tasks} = props;
  const n = tasks.length;
  const t = buildTimeline(n);
  const pop = (
    at: number,
    config: {damping: number; stiffness: number; mass: number} = SPRING_POP,
  ) => spring({frame: Math.max(0, frame - at), fps, config});
  const ease = (at: number, length: number) => {
    const v = interpolate(frame, [at, at + length], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    return v * v * (3 - 2 * v);
  };
  const enter = pop(0),
    rise = ease(BEATS.rise, 22),
    take = ease(t.takeover, 22);
  const gauge = pop(t.gauge),
    warn = pop(t.warning),
    collapse = ease(t.takeover, 17);
  const tremor =
    Math.sin((frame - t.warning) * 1.7) *
    2.8 *
    Math.exp(-Math.max(0, frame - t.warning) * 0.28) *
    Number(frame >= t.warning);
  const hit = t.burst.reduce(
    (v, at) => v + Math.sin(Math.PI * clamp((frame - at) / 15)) * 0.013,
    0,
  );
  const inputX = mix(960, 388, take),
    inputY = mix(mix(540, 213, rise), 506, take);
  const sourceScale = mix(mix(1, 0.68, rise), 0.85, take) * mix(0.77, 1, enter);
  const cw = n === 4 ? 320 : 366,
    gap = 48;
  const bayX = 782,
    bayY = 470,
    bayW = 982,
    bayH = 235;
  const slotW = (bayW - 32 - (n - 1) * 14) / n;
  return (
    <AbsoluteFill
      style={{
        fontFamily: FONT_STACK,
        fontWeight: 800,
        color: ink,
        whiteSpace: 'nowrap',
      }}
    >
      <Stage
        camera={{x: 960 + tremor, y: 540 - tremor * 0.55, zoom: 1 + hit}}
        grid={48}
        gridAlpha={0.105}
      >
        <svg
          style={{...box(0, 0, 1920, 1080), opacity: take}}
          viewBox="0 0 1920 1080"
        >
          <path
            d="M602 535 C665 535 669 609 759 609"
            stroke={alpha(ink, 0.42)}
            strokeWidth="4"
            strokeDasharray="7 8"
            fill="none"
          />
          <path
            d="M602 535 C665 535 669 609 759 609"
            pathLength="100"
            stroke={accent}
            strokeLinecap="round"
            strokeWidth="7"
            strokeDasharray="8 112"
            strokeDashoffset={-((Math.max(0, frame - t.takeover) * 2.8) % 120)}
            fill="none"
          />
        </svg>
        <SharedElement id="workload-input-card"
          style={{
            ...box(inputX - 260, inputY - 134, 520, 268),
            background: ink,
            color: paper,
            border: `9px solid ${paper}`,
            borderRadius: 39,
            scale: sourceScale,
            rotate: `${mix(-3, 0, take)}deg`,
            translate: `0 ${70 * (1 - enter)}px`,
            opacity: clamp(enter * 3),
            boxShadow: panelShadow,
          }}
        >
          {!props.cleanLabels && <div
            style={{
              ...box(31, 24, 440, 34),
              display: 'flex',
              gap: 12,
              alignItems: 'center',
              fontSize: 23,
              letterSpacing: 3,
            }}
          >
            <span
              style={{
                width: 14,
                height: 14,
                borderRadius: '50%',
                background: accent,
                opacity: 0.82 + 0.18 * Math.cos(frame * 0.23),
              }}
            />
            REC
            <span style={{marginLeft: 'auto', display: 'flex', gap: 5}}>
              {[0, 1, 2, 3, 4].map((i) => (
                <i
                  key={i}
                  style={{
                    width: 5,
                    height: 19,
                    borderRadius: 2,
                    background: alpha(paper, 0.42),
                  }}
                />
              ))}
            </span>
          </div>}
          <div
            style={{
              ...box(31, 58, 440, 97),
              fontSize: fit(props.inputTime, 88, 440),
              lineHeight: 1.08,
              letterSpacing: -4,
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            {props.inputTime}
          </div>
          <div
            style={{
              ...box(30, 167, 442, 58),
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              borderTop: `2px solid ${alpha(paper, 0.19)}`,
              paddingTop: 8,
            }}
          >
            <span style={{fontSize: fit(props.inputLabel, 34, 230)}}>
              {props.inputLabel}
            </span>
            <span style={{width: 178, height: 52}}>
              <Waveform phase={frame * 0.046} />
            </span>
          </div>
        </SharedElement>

        <div
          style={{
            ...box(
              mix(350, 281, collapse),
              mix(823, 662, collapse) + 38 * (1 - gauge),
              mix(1220, 214, collapse),
              mix(99, 66, collapse),
            ),
            background: collapse > 0.98 ? canvas : paper,
            borderRadius: 48,
            boxShadow: panelShadow,
            scale: mix(0.88, 1, gauge),
            opacity: clamp(gauge * 3),
          }}
        >
          <div
            style={{
              ...box(14, 14, 1192, 68),
              borderRadius: 40,
              overflow: 'hidden',
              background: canvas,
              boxShadow: recess,
              display: 'flex',
              opacity: 1 - ease(t.takeover, 6),
              scale: 1 - collapse,
              transformOrigin: 'left center',
            }}
          >
            <div
              style={{
                ...center,
                width: 167,
                background: ink,
                color: paper,
                fontSize: fit(props.recordTime, 31, 145),
              }}
            >
              {props.recordTime}
            </div>
            <div
              style={{
                width: 1025 * clamp(pop(t.surge, SPRING_SNAP)),
                background: accent,
                color: paper,
                overflow: 'hidden',
                display: 'flex',
                alignItems: 'center',
                fontSize: fit(props.editTime, 35, 490),
              }}
            >
              <span style={{marginLeft: 28}}>{props.editTime}</span>
            </div>
          </div>
          <div
            style={{
              position: 'absolute',
              right: 16,
              top: -47,
              opacity: clamp(warn * 3) * (1 - ease(t.takeover, 6)),
              scale: warn,
            }}
          >
            <StickerTag rotateDeg={-6} fontSize={fit(props.warning, 34, 310)}>
              <Clock />
              &nbsp;{props.warning}
            </StickerTag>
          </div>
          <div
            style={{
              position: 'absolute',
              inset: 0,
              ...center,
              color: alpha(ink, 0.6),
              opacity: collapse ** 5,
              fontSize: fit(props.oldTime, 39, 170),
            }}
          >
            <span style={{position: 'relative'}}>
              {props.oldTime}
              <i
                style={{
                  position: 'absolute',
                  left: '-10%',
                  width: '120%',
                  height: 4,
                  top: '50%',
                  rotate: '-12deg',
                  background: accent,
                }}
              />
            </span>
          </div>
        </div>

        <TactileCard
          radius={42}
          opacity={take}
          style={{
            ...box(744, 301, 1058, 466),
            boxShadow: panelShadow,
            translate: `0 ${72 * (1 - take)}px`,
            scale: 0.96 + 0.04 * take,
          }}
        >
          {[screw(22, 22), screw(1022, 22), screw(22, 429), screw(1022, 429)]}
          <div
            style={{
              ...box(44, 37, 97, 97),
              borderRadius: 24,
              background: accent,
              color: paper,
              ...center,
              fontSize: 52,
              letterSpacing: -3,
              boxShadow: panelShadow,
            }}
          >
            AI
            <span style={{position: 'absolute', right: 4, top: -8}}>
              <Spark />
            </span>
          </div>
          <div
            style={{
              ...box(170, 40, 470, 91),
              display: 'flex',
              alignItems: 'center',
              fontSize: fit(props.headline, 57, 470),
              letterSpacing: -2,
            }}
          >
            {props.headline}
          </div>
          <div style={{position: 'absolute', right: 46, top: 57}}>
            <StickerTag
              variant="ink"
              rotateDeg={3}
              fontSize={fit(props.automationLabel, 26, 260)}
            >
              {props.automationLabel}
            </StickerTag>
          </div>
          <div
            style={{
              ...box(bayX - 744, bayY - 301, bayW, bayH),
              borderRadius: 30,
              background: canvas,
              boxShadow: recess,
            }}
          >
            {tasks.map((_, i) => (
              <div
                key={i}
                style={{
                  ...box(16 + i * (slotW + 14), 15, slotW, bayH - 30),
                  borderRadius: 20,
                  background: alpha(ink, 0.16),
                  boxShadow: recess,
                }}
              />
            ))}
          </div>
          <div
            style={{
              position: 'absolute',
              right: 50,
              bottom: 28,
              display: 'flex',
              gap: 6,
            }}
          >
            {t.dock.map((at) => (
              <i
                key={at}
                style={{
                  width: 24,
                  height: 5,
                  borderRadius: 3,
                  background: frame >= at + 16 ? accent : canvas,
                }}
              />
            ))}
          </div>
        </TactileCard>
        {tasks.map((task, i) => {
          const appear = pop(t.burst[i]),
            dock = ease(t.dock[i], 18);
          const queue = ease(t.takeover, 15);
          const width = mix(mix(cw, cw * 0.55, queue), slotW - 8, dock);
          const height = mix(mix(364, 172, queue), 197, dock);
          const leftCenter = 960 + (i - (n - 1) / 2) * (cw + gap);
          const cx = mix(
            leftCenter,
            bayX + 16 + i * (slotW + 14) + slotW / 2,
            dock,
          );
          const cy =
            mix(mix(551 + (i % 2) * 10, 829, queue), bayY + bayH / 2, dock) -
            44 * Math.sin(dock * Math.PI) +
            48 * (1 - appear);
          const compact = clamp(queue + dock);
          const tilt = [-4, 2.5, -3, 3][i] * (1 - dock);
          const artH = mix(185, 87, compact);
          const cap = String(i + 1).padStart(2, '0');
          const lock = pop(t.dock[i] + 15, SPRING_SNAP);
          return (
            <SharedElement id={`workload-task-${i}`}
              key={i}
              style={{
                ...box(cx - width / 2, cy - height / 2, width, height),
                background: paper,
                borderRadius: mix(30, 19, compact),
                boxShadow: panelShadow,
                scale: mix(0.62, 1, appear),
                opacity: clamp(appear * 4),
                rotate: `${tilt - 7 * (1 - appear)}deg`,
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  inset: 3,
                  borderRadius: 17,
                  background: ink,
                  opacity: dock,
                }}
              />
              <div
                style={{
                  ...box(14, 14, width - 28, artH),
                  background: canvas,
                  borderRadius: mix(20, 10, compact),
                  ...center,
                }}
              >
                <div
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: '7.5%',
                    width: '85%',
                    height: artH,
                  }}
                >
                  <TaskArt icon={task.icon} />
                </div>
                <span
                  style={{
                    ...box(9, 9, 42, 27),
                    ...center,
                    borderRadius: 7,
                    font: 'bold 17px monospace',
                    background: ink,
                    color: paper,
                  }}
                >
                  {cap}
                </span>
              </div>
              <div
                style={{
                  position: 'absolute',
                  left: 22,
                  top: artH + mix(33, 17, compact),
                  fontSize: fit(
                    task.title,
                    mix(52, 34, compact),
                    width - 54 - 48 * dock,
                  ),
                  color: dock > 0.5 ? paper : ink,
                  letterSpacing: -1.5,
                }}
              >
                {task.title}
              </div>
              <div
                style={{
                  position: 'absolute',
                  left: 24,
                  bottom: mix(28, 15, compact),
                  fontSize: fit(
                    task.subtitle,
                    mix(25, 19, compact),
                    width - 82,
                  ),
                  opacity: 1 - queue,
                  color: alpha(ink, 0.72),
                }}
              >
                {task.subtitle}
              </div>
              <div
                style={{
                  position: 'absolute',
                  bottom: 18,
                  left: 23,
                  display: 'flex',
                  gap: 4,
                  opacity: dock,
                }}
              >
                {[0, 1, 2, 3, 4, 5].map((k) => (
                  <i
                    key={k}
                    style={{
                      width: 4,
                      height: 9,
                      borderRadius: 2,
                      background: alpha(paper, 0.38),
                    }}
                  />
                ))}
              </div>
              <div
                style={{
                  position: 'absolute',
                  right: 18,
                  bottom: 29,
                  width: 32,
                  height: 32,
                  ...center,
                  background: accent,
                  borderRadius: 16,
                  scale: lock,
                  opacity: clamp(lock),
                }}
              >
                <svg width="21" height="21" viewBox="0 0 24 24">
                  <path
                    d="m4 12 5 5 11-12"
                    fill="none"
                    stroke={paper}
                    strokeWidth="3.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
            </SharedElement>
          );
        })}
      </Stage>
    </AbsoluteFill>
  );
};
