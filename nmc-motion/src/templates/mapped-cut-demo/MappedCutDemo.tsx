import { SharedElement } from '../../lib/SharedElements';
import type {CSSProperties} from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {Stage} from '../../lib/Stage';
import {EmphasisBox} from '../../lib/emphasis';
import {popSpring, SHADOW_CARD, StickerTag} from '../../lib/tactile';
import {COLORS, FONT_STACK, alpha} from '../../theme';
import type {MappedCutDemoProps} from './schema';
import {beats} from './timeline';

const {ink, paper, canvas, accent} = COLORS;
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
const shell: CSSProperties = {
  borderRadius: 32,
  background: paper,
  boxShadow: `inset 0 -6px 1px ${alpha(ink, 0.09)}, 0 3px 0 ${alpha(ink, 0.09)}, ${SHADOW_CARD}`,
};
const mid: CSSProperties = {display: 'grid', placeItems: 'center'};
const progress = (frame: number, start: number, duration: number) =>
  Math.min(1, Math.max(0, (frame - start) / duration));
const smooth = (v: number) => v * v * (3 - 2 * v);
const fit = (s: string, width: number, cap: number) =>
  Math.min(cap, width / Math.max(1, Array.from(s).length));
type Pair = MappedCutDemoProps['pairs'][number];

function Glyph({
  type,
  size,
}: {
  type: 'scissors' | 'check' | 'text' | 'film';
  size: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {type === 'scissors' && (
        <>
          <circle cx="7" cy="9" r="4" />
          <circle cx="7" cy="23" r="4" />
          <path d="m10 12 17 13M10 20 27 7" />
        </>
      )}
      {type === 'check' && <path d="m5 17 7 7L27 8" />}
      {type === 'text' && <path d="M5 7h22M5 15h22M5 23h13" />}
      {type === 'film' && (
        <>
          <rect x="3" y="6" width="26" height="20" rx="3" />
          <path d="M4 12h24M10 7v5m7-5v5m7-5v5" />
        </>
      )}
    </svg>
  );
}

function Wave({kind, index}: {kind: Pair['kind']; index: number}) {
  return (
    <svg
      width="100%"
      height="52"
      viewBox="0 0 240 52"
      preserveAspectRatio="none"
      style={{display: 'block'}}
    >
      <path
        d="M0 26h240"
        stroke={alpha(paper, 0.65)}
        strokeWidth={kind === 'pause' ? 3 : 1}
      />
      {kind !== 'pause' &&
        Array.from({length: 48}, (_, i) => {
          const texture = Math.abs(
            Math.cos(i * 1.28 + index) * Math.sin(i * 0.19 + index),
          );
          const h =
            kind === 'keep'
              ? 4 + 43 * texture
              : 2 + 26 * texture * Math.exp(-Math.pow((i - 17) / 8, 2));
          return (
            <rect
              key={i}
              x={i * 5}
              y={(52 - h) / 2}
              width="3"
              height={h}
              rx="1.5"
              fill={paper}
            />
          );
        })}
    </svg>
  );
}

function Panel({
  top,
  height,
  width,
  audio,
  cleanLabels,
}: {
  top: number;
  height: number;
  width: number;
  audio?: boolean;
  cleanLabels?: boolean;
}) {
  return (
    <SharedElement id={audio ? "mapped-timeline-bar" : undefined} style={{...box(0, top, width, height), ...shell}}>
      <div
        style={{
          ...box(32, 24, 154, height - 48),
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          gap: 7,
        }}
      >
        <Glyph type={audio ? 'film' : 'text'} size={34} />
        <b style={{fontSize: 29}}>{audio ? '时间轴' : '语音文稿'}</b>
        {!cleanLabels && <span
          style={{
            fontSize: 13,
            letterSpacing: 2,
            fontWeight: 700,
            color: alpha(ink, 0.58),
          }}
        >
          {audio ? 'TIMELINE' : 'TRANSCRIPT'}
        </span>}
      </div>
      <div
        style={{
          ...box(195, 17, width - 221, height - 38),
          borderRadius: 22,
          background: canvas,
          boxShadow: `inset 0 3px 5px ${alpha(ink, 0.14)}`,
        }}
      />
    </SharedElement>
  );
}

function Console({pairs, handoff, cleanLabels}: Pick<MappedCutDemoProps, 'pairs'> & {handoff?: boolean; cleanLabels?: boolean}) {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const ripple = smooth(progress(frame, beats.cut, 21));
  const compact = smooth(progress(frame, beats.compact, 21));
  const entrance = popSpring(frame, 0, fps);
  const originalWidth = 1435 / pairs.length;
  const survivors = pairs.filter((p) => p.kind === 'keep').length;
  const panelWidth =
    1680 - originalWidth * (pairs.length - Math.max(1, survivors)) * ripple;
  let nextX = 207;
  const approach = handoff ? 1 - smooth(progress(frame, 18, 43)) : 0;
  const transcriptOpacity = handoff ? smooth(progress(frame, 46, 15)) : 1;
  const trackY = 254 - 62 * compact - 258 * approach;
  const topH = 160 - 12 * compact;
  const clipH = 152 - 20 * compact;
  return (
    <div
      style={{
        ...box(
          (1920 - panelWidth) / 2,
          330 - 98 * compact + 30 * (1 - entrance),
          panelWidth,
          510,
        ),
        opacity: Math.min(1, entrance * 3),
      }}
    >
      <div style={{opacity: transcriptOpacity}}><Panel width={panelWidth} top={0} height={topH} cleanLabels={cleanLabels} /></div>
      <Panel width={panelWidth} top={trackY} height={clipH + 64} audio cleanLabels={cleanLabels} />
      {pairs.map((pair, index) => {
        const kept = pair.kind === 'keep';
        const width = originalWidth * (kept ? 1 : 1 - ripple);
        const left = nextX;
        nextX += width;
        if (width < 2) return null;
        const center = left + width / 2;
        const trigger = Math.ceil(
          beats.scan +
            ((index + 0.5) / pairs.length) * (beats.scanEnd - beats.scan),
        );
        const flagged = !kept && frame >= trigger;
        const draw = smooth(
          progress(frame, 9 + (index * 40) / (pairs.length - 1), 18),
        );
        const gutter = 14 * (1 - ripple);
        const inner = Math.max(1, width - gutter);
        const opacity = kept ? 1 : 1 - ripple;
        const clipY = trackY + 28;
        const wireY = topH - 13;
        const wireH = clipY - wireY - 3;
        return (
          <div key={pair.id + '-' + index} style={{opacity}}>
            <svg
              style={{...box(center - 9, wireY, 18, Math.max(0, wireH)), opacity: transcriptOpacity}}
              viewBox={`0 0 18 ${Math.max(1, wireH)}`}
            >
              <path
                d={`M9 3v${draw * (wireH - 8)}`}
                stroke={flagged ? accent : alpha(ink, 0.55)}
                strokeWidth="3"
                strokeDasharray="5 6"
              />
              <circle cx="9" cy="5" r="5" fill={flagged ? accent : ink} />
              <circle cx="9" cy={5 + draw * (wireH - 11)} r="5" fill={accent} />
            </svg>
            <EmphasisBox
              active={flagged}
              triggerFrame={trigger}
              mode="shake-hit"
              radius={18}
              style={{
                ...box(left + gutter / 2, 29, inner, topH - 62),
                opacity: transcriptOpacity,
                ...mid,
                background: flagged ? accent : paper,
                color: flagged ? paper : ink,
                boxShadow: SHADOW_CARD,
              }}
            >
              <b
                style={{
                  fontSize: fit(pair.text, Math.max(0, inner - 22), 35),
                  textDecoration: flagged ? 'line-through' : undefined,
                }}
              >
                {pair.text}
              </b>
            </EmphasisBox>
            <EmphasisBox
              active={flagged}
              triggerFrame={trigger}
              mode="shake-hit"
              sharedId="mapped-timeline-bar"
              radius={16}
              style={{
                ...box(left + gutter / 2, clipY, inner, clipH),
                overflow: 'hidden',
                background: flagged ? accent : ink,
                color: paper,
              }}
            >
              <div
                style={{
                  margin: '13px 15px 0',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  fontWeight: 750,
                }}
              >
                <span style={{fontSize: fit(pair.clipLabel, inner * 0.54, 23)}}>
                  {pair.clipLabel}
                </span>
                <span
                  style={{fontSize: fit(pair.durationLabel, inner * 0.26, 20)}}
                >
                  {pair.durationLabel}
                </span>
              </div>
              <div style={{margin: '6px 15px'}}>
                <Wave kind={pair.kind} index={index} />
              </div>
              <div
                style={{
                  position: 'absolute',
                  bottom: 12,
                  left: 16,
                  right: 16,
                  display: 'flex',
                  justifyContent: 'space-between',
                }}
              >
                {Array.from({length: 12}, (_, i) => (
                  <i
                    key={i}
                    style={{
                      width: 7,
                      height: 5,
                      borderRadius: 1,
                      background: alpha(paper, 0.46),
                    }}
                  />
                ))}
              </div>
            </EmphasisBox>
            {flagged && (
              <div
                style={{
                  ...box(center - 19, wireY + wireH / 2 - 19, 38, 38),
                  ...mid,
                  borderRadius: 20,
                  background: paper,
                  color: accent,
                  boxShadow: SHADOW_CARD,
                }}
              >
                <Glyph type="scissors" size={25} />
              </div>
            )}
          </div>
        );
      })}
      {frame >= beats.scan && frame < beats.cut && (
        <div
          style={{
            ...box(
              207 + 1435 * progress(frame, beats.scan, 32),
              8,
              4,
              trackY + clipH + 34,
            ),
            background: accent,
            boxShadow: `0 0 0 2px ${alpha(paper, 0.8)}`,
          }}
        >
          <div
            style={{
              ...box(-19, -24, 42, 25),
              ...mid,
              borderRadius: 6,
              background: accent,
              color: paper,
              fontWeight: 800,
            }}
          >
            AI
          </div>
        </div>
      )}
    </div>
  );
}

export function MappedCutDemo({
  headerKicker,
  headerTitle,
  pairs,
  takes,
  outroBadge,
  handoff,
  showMappingFirst,
}: MappedCutDemoProps & {handoff?: boolean; showMappingFirst?: boolean}) {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const tray = popSpring(frame, beats.compact, fps);
  const selected = popSpring(frame, beats.select, fps);
  const done = handoff && !showMappingFirst ? 1 : popSpring(frame, 127, fps);
  const cardWidth = (1608 - 18 * (takes.length - 1)) / takes.length;
  return (
    <Stage camera={{x: 960, y: 540, zoom: 1}} grid={46} gridAlpha={0.085}>
      <div
        style={{
          ...box(0, 0, 1920, 1080),
          color: ink,
          fontFamily: FONT_STACK,
          whiteSpace: 'nowrap',
        }}
      >
        <div
          style={{
            ...box(120, 78, 1100, 44),
            display: 'flex',
            gap: 14,
            alignItems: 'center',
            fontWeight: 800,
            fontSize: fit(headerKicker, 840, 27),
          }}
        >
          <span
            style={{
              width: 39,
              height: 39,
              ...mid,
              background: accent,
              color: paper,
              borderRadius: 12,
            }}
          >
            <Glyph type="scissors" size={28} />
          </span>
          {headerKicker}
        </div>
        <b
          style={{
            ...box(117, 129, 1260, 90),
            fontSize: fit(headerTitle, 1250, 68),
            lineHeight: 1.18,
          }}
        >
          {headerTitle}
        </b>
        <SharedElement id="mapped-status-badge"
          style={{
            position: 'absolute',
            right: 120,
            top: 151,
            opacity: Math.min(1, done * 2),
            scale: done,
          }}
        >
          <StickerTag variant="ink" rotateDeg={2} fontSize={25}>
            已删除 {pairs.filter((p) => p.kind !== 'keep').length} 处冗余
          </StickerTag>
        </SharedElement>
        <Console pairs={pairs} handoff={handoff} cleanLabels={showMappingFirst} />
        <div
          style={{
            ...box(120, 712 + 42 * (1 - tray), 1680, 264),
            ...shell,
            opacity: Math.min(1, tray * 2),
          }}
        >
          <b style={{...box(37, 22, 680, 52), fontSize: 34}}>多遍重录择优</b>
          <div
            style={{
              position: 'absolute',
              right: 37,
              top: 23,
              fontWeight: 750,
              fontSize: fit(outroBadge, 660, 27),
              opacity: Math.min(1, selected * 2),
            }}
          >
            {outroBadge}
          </div>
          {takes.map((take, i) => {
            const decision = smooth(
              progress(frame, take.kept ? beats.select : 164 + i * 2, 13),
            );
            return (
              <EmphasisBox
                key={i}
                mode="red-ring"
                active={take.kept}
                triggerFrame={beats.select}
                radius={20}
                style={{
                  ...box(
                    36 + i * (cardWidth + 18),
                    94 - (take.kept ? 6 * decision : 0),
                    cardWidth,
                    133,
                  ),
                  background: take.kept && frame >= beats.select ? ink : canvas,
                  color: take.kept && frame >= beats.select ? paper : ink,
                  boxShadow:
                    take.kept && decision > 0 ? SHADOW_CARD : undefined,
                }}
              >
                <div
                  style={{
                    margin: '16px 23px',
                    opacity: take.kept ? 1 : 1 - 0.52 * decision,
                  }}
                >
                  <b style={{fontSize: fit(take.label, cardWidth - 196, 26)}}>
                    {take.label}
                  </b>
                  <div
                    style={{
                      fontSize: fit(take.note, cardWidth - 50, 34),
                      fontWeight: 750,
                      marginTop: 8,
                    }}
                  >
                    {take.note}
                  </div>
                </div>
                {take.kept ? (
                  <div
                    style={{
                      position: 'absolute',
                      right: 13,
                      top: 8,
                      scale: selected,
                    }}
                  >
                    <StickerTag fontSize={19} rotateDeg={-3}>
                      <Glyph type="check" size={22} />
                      仅留最佳
                    </StickerTag>
                  </div>
                ) : (
                  <div
                    style={{
                      ...box(16, 72, (cardWidth - 32) * decision, 4),
                      background: accent,
                      borderRadius: 3,
                      rotate: '-5deg',
                    }}
                  />
                )}
              </EmphasisBox>
            );
          })}
        </div>
      </div>
    </Stage>
  );
}
