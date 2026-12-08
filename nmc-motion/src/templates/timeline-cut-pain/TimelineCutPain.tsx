import { SharedElement } from '../../lib/SharedElements';
import type {CSSProperties} from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {Stage} from '../../lib/Stage';
import {EmphasisBox} from '../../lib/emphasis';
import {popSpring, SHADOW_CARD, StickerTag} from '../../lib/tactile';
import {alpha, COLORS, FONT_STACK} from '../../theme';
import type {TimelineCutPainProps} from './schema';
import {buildTimeline} from './timeline';
import {Scissors, Tracks, trackWidth, zoneCenter} from './Tracks';

const {paper, ink, canvas, accent} = COLORS;
const place = (left: number, top: number): CSSProperties => ({
  position: 'absolute',
  left,
  top,
});
const row: CSSProperties = {display: 'flex', alignItems: 'center', gap: 12};
const progress = (t: number, duration: number) =>
  Math.max(0, Math.min(1, t / duration));
const ease = (p: number) => p * p * (3 - 2 * p);
const fit = (text: string, width: number, max: number) =>
  Math.min(max, width / Math.max(1, Array.from(text).length));
const cutSpan = 94;
const cutDuration = 20;

export function TimelineCutPain(props: TimelineCutPainProps & { thumbnail?: string }) {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const {issues, title, kicker, totalCostLabel} = props;
  const {stops, summary} = buildTimeline(props);
  const counts = issues.map((issue, i) =>
    Math.floor(progress(frame - stops[i], cutDuration) * issue.cutsAdded),
  );
  const active = stops.findIndex((t) => frame >= t && frame < t + cutDuration);
  let cursor = 0;
  let departure = 0;
  issues.forEach((issue, i) => {
    const start = zoneCenter(i, issues.length) - cutSpan / 2;
    const t = stops[i];
    const arrival = ease(progress(frame - departure, t - departure));
    cursor += (start - cursor) * arrival;
    if (frame >= t)
      cursor = start + (cutSpan * counts[i]) / Math.max(1, issue.cutsAdded);
    departure = t + cutDuration;
  });
  cursor +=
    (trackWidth - 4 - cursor) *
    ease(progress(frame - departure, summary - departure));
  const snipPhase =
    active < 0
      ? 0
      : (((frame - stops[active]) * issues[active].cutsAdded) / cutDuration) %
        1;
  const snip = 1 - snipPhase;
  const slam = popSpring(frame, summary, fps);
  const rise = popSpring(frame, 0, fps);

  return (
    <Stage camera={{x: 960, y: 540, zoom: 1}} grid={46} gridAlpha={0.085}>
      <div
        style={{
          ...place(0, 0),
          width: 1920,
          height: 1080,
          fontFamily: FONT_STACK,
          color: ink,
          whiteSpace: 'nowrap',
        }}
      >
        <div
          style={{
            ...place(120, 65),
            ...row,
            background: accent,
            color: paper,
            fontSize: fit(kicker, 1250, 26),
            fontWeight: 800,
            borderRadius: 28,
            padding: '7px 21px',
          }}
        >
          <Scissors size={30} />
          {kicker}
        </div>
        <b
          style={{
            ...place(117, 125),
            fontSize: fit(title, 1660, 66),
            lineHeight: 1.2,
          }}
        >
          {title}
        </b>
        <div
          style={{
            ...place(120, 260 + 16 * (1 - rise)),
            width: 1680,
            height: 430,
            background: paper,
            borderRadius: 34,
            boxShadow: `inset 0 -7px 2px ${alpha(ink, 0.09)}, 0 3px 0 ${alpha(ink, 0.12)}, ${SHADOW_CARD}`,
          }}
        >
          <div
            style={{...place(35, 23), ...row, fontSize: 28, fontWeight: 800}}
          >
            <span
              style={{
                background: ink,
                color: paper,
                padding: '4px 10px',
                borderRadius: 8,
                fontSize: 20,
              }}
            >
              ▶
            </span>
            原始口播
          </div>
          <div
            style={{
              position: 'absolute',
              right: 34,
              top: 17,
              ...row,
              padding: '7px 18px',
              background: ink,
              color: paper,
              borderRadius: 14,
              fontSize: 26,
              fontWeight: 800,
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            <Scissors size={27} />
            {counts.reduce((a, b) => a + b, 0)} 刀
          </div>
          <div
            style={{
              ...place(26, 78),
              width: 1628,
              height: 318,
              borderRadius: 22,
              background: canvas,
              boxShadow: `inset 0 3px 6px ${alpha(ink, 0.12)}`,
            }}
          />
          {['V1', 'A1'].map((s, i) => (
            <b
              key={s}
              style={{
                ...place(49, 220 + 90 * i),
                fontSize: 27,
                letterSpacing: 1,
              }}
            >
              {s}
            </b>
          ))}
          <SharedElement id="manual-timeline-bar" style={{...place(152, 194)}}>
            <Tracks issues={issues} thumbnail={props.thumbnail} />
          </SharedElement>
          {issues.map((issue, i) => {
            const t = stops[i];
            if (frame < t) return null;
            const center = 152 + zoneCenter(i, issues.length);
            const cell = trackWidth / issues.length;
            const last = i === issues.length - 1 || frame < stops[i + 1];
            const label = `${issue.label} · ${issue.detail}`;
            const visibleCuts = Math.min(16, issue.cutsAdded);
            return (
              <div key={i}>
                {Array.from({length: visibleCuts}, (_, j) => {
                  const fraction = (j + 1) / visibleCuts;
                  if (counts[i] < Math.ceil(fraction * issue.cutsAdded))
                    return null;
                  return (
                    <SharedElement id="manual-timeline-bar"
                      key={j}
                      style={{
                        ...place(
                          center - cutSpan / 2 + fraction * cutSpan,
                          194,
                        ),
                        width: 2,
                        height: 176,
                        background: paper,
                        boxShadow: `-2px 0 ${ink}`,
                      }}
                    />
                  );
                })}
                <div
                  style={{
                    ...place(center - cell / 2, 99),
                    width: cell,
                    display: 'flex',
                    justifyContent: 'center',
                    scale: popSpring(frame, t, fps),
                    rotate: `${i % 2 ? 1.8 : -2}deg`,
                  }}
                >
                  <EmphasisBox mode="shake-hit" triggerFrame={t} active={last}>
                    <StickerTag
                      variant={last ? 'accent' : 'ink'}
                      rotateDeg={0}
                      fontSize={fit(label, cell - 89, 27)}
                      style={{gap: 9}}
                    >
                      <span style={{fontSize: 16, letterSpacing: 1}}>
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      {label}
                    </StickerTag>
                  </EmphasisBox>
                </div>
              </div>
            );
          })}
          <SharedElement id="manual-timeline-bar"
            style={{
              ...place(152 + cursor - 2, 181),
              width: 4,
              height: 196,
              background: accent,
              boxShadow: `0 0 0 1px ${paper}`,
            }}
          >
            <div
              style={{
                ...place(-10, -9),
                width: 24,
                height: 19,
                background: accent,
                clipPath: 'polygon(0 0,100% 0,100% 40%,50% 100%,0 40%)',
              }}
            />
            {active >= 0 && (
              <div
                style={{
                  ...place(-23, 5 + 12 * snip),
                  borderRadius: 14,
                  padding: 3,
                  display: 'flex',
                  background: paper,
                  color: ink,
                  boxShadow: SHADOW_CARD,
                }}
              >
                <Scissors size={42} closure={snip} />
              </div>
            )}
          </SharedElement>
        </div>
        <div
          style={{
            ...place(120, 735 + 16 * (1 - slam)),
            width: 1680,
            display: 'flex',
            justifyContent: 'center',
            scale: slam,
          }}
        >
          <StickerTag sharedId="manual-cost-badge"
            variant="ink"
            rotateDeg={-1.4}
            fontSize={fit(totalCostLabel, 1300, 48)}
            style={{gap: 19, padding: '12px 26px 14px 14px', borderWidth: 7}}
          >
            <svg width="55" height="55" viewBox="0 0 55 55">
              <rect width="55" height="55" rx="13" fill={accent} />
              <g
                fill="none"
                stroke={paper}
                strokeWidth="3.5"
                strokeLinecap="round"
              >
                <circle cx="28" cy="31" r="14" />
                <path d="M28 20v11l7 3M23 10h10m-5 1v5m10 2 3-3" />
              </g>
            </svg>
            {totalCostLabel}
          </StickerTag>
        </div>
      </div>
    </Stage>
  );
}
