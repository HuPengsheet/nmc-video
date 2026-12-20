import { useCurrentFrame } from 'remotion';
import type { CSSProperties } from 'react';
import type { ShotOf, MediaAsset, Crop } from '../schema';
import type { resolveFeatureLayout } from '../featureLayout';
import { AssetFrame } from '../components/MediaFrame';
import { BrandLogo, TerminalIcon } from '../styles/tactile-canvas/icons';
import { Panel, StickerTag } from '../styles/tactile-canvas/primitives';
import { COLORS } from '../styles/tactile-canvas/tokens';
import { Scene, mono, row, useCue, muted } from './SceneKit';

type Feature = ShotOf<'project-feature'>;
type Props = { shot: Feature; layout: ReturnType<typeof resolveFeatureLayout>; asset?: MediaAsset };
type Active = (index: number) => boolean;
const { ink, paper, accent } = COLORS;
const pos = ({ x, y, width, height }: Crop): CSSProperties => ({
  position: 'absolute',
  left: x - 120,
  top: y - 165,
  width,
  height,
  boxSizing: 'border-box',
  whiteSpace: 'nowrap',
});
const edge = (on: boolean) => '6px solid ' + (on ? accent : paper);
const current = <T extends { revealAtFrame: number }>(states: T[] | undefined, f: number) =>
  states?.filter((c) => c.revealAtFrame <= f).at(-1);

const Rail = ({ shot, layout, active }: Props & { active: Active }) => {
  const f = useCurrentFrame();
  const signs = shot.stickers ?? [];
  const paths = signs.flatMap((s, i) =>
    (s.connectTo ?? []).map((j) => {
      if (!current(signs[j].statusCues, f) || f >= (signs[j].until ?? Infinity)) return null;
      const a = layout.stickers[i],
        b = layout.stickers[j];
      const x = a.x + a.width / 2,
        y = a.y + a.height,
        u = b.x + b.width / 2,
        v = b.y - 12,
        mid = (y + v) / 2;
      return (
        <path
          key={i + '-' + j}
          d={`M${x} ${y} C${x} ${mid + 25} ${u} ${mid - 25} ${u} ${v} m-9 -10 l9 10 9 -10`}
        />
      );
    }),
  );
  return (
    <>
      {paths.length > 0 && (
        <svg
          width={1680}
          height={710}
          viewBox="120 165 1680 710"
          style={{ position: 'absolute', inset: 0 }}
          fill="none"
          stroke={accent}
          strokeWidth={5}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {paths}
        </svg>
      )}
      {signs.map((s, i) => {
        const status = current(s.statusCues, f);
        const on = active(i);
        return (
          <StickerTag
            key={i}
            rotateDeg={0}
            variant={on ? 'accent' : (s.variant ?? 'paper')}
            fontSize={s.fontSize ?? 30}
            style={{
              ...pos(layout.stickers[i]),
              visibility: status && f < (s.until ?? Infinity) ? 'visible' : 'hidden',
              padding: '0 14px',
              gap: 12,
              border: edge(false),
              borderRadius: s.value ? 26 : 18,
            }}
          >
            {s.icon && <BrandLogo name={s.icon} size={s.fontSize ?? 30} />}
            {status?.text}
            {s.value && <strong style={{ fontSize: s.height * 0.55, fontWeight: 900 }}>{s.value}</strong>}
          </StickerTag>
        );
      })}
    </>
  );
};

const Terminals = ({ shot, layout, active }: Props & { active: Active }) => {
  const f = useCurrentFrame(),
    pulse = shot.pulse!,
    diagram = shot.diagram!;
  const t = Math.max(0, Math.min(1, (f - pulse.from) / (pulse.to - pulse.from)));
  const [, , folder, effect] = layout.terminals;
  return (
    <>
      <svg
        width={layout.rail.width}
        height={layout.rail.height}
        viewBox="0 0 1680 590"
        style={pos(layout.rail)}
        fill="none"
        strokeWidth={5}
      >
        {['M420 236 C420 312 710 291 710 362', 'M1260 236 C1260 312 970 291 970 362'].map((d) => (
          <g key={d}>
            <path d={d} stroke={f > pulse.to ? accent : muted} opacity={f > pulse.to ? 1 : 0.35} />
            {f >= pulse.from && f <= pulse.to && (
              <path
                d={d}
                pathLength={100}
                stroke={accent}
                strokeDasharray="14 110"
                strokeDashoffset={14 - 100 * t}
              />
            )}
          </g>
        ))}
      </svg>
      {diagram.sources.map((node, i) => (
        <Panel
          key={node.id}
          variant="ink"
          style={{ ...pos(layout.terminals[i]), border: edge(active(i)), padding: '0 28px' }}
        >
          <div
            style={{
              ...row,
              height: 56,
              borderBottom: '1px solid ' + muted,
              gap: 10,
              fontSize: 23,
              fontWeight: 700,
            }}
          >
            {[0, 1, 2].map((n) => (
              <span
                key={n}
                style={{
                  width: 11,
                  height: 11,
                  borderRadius: 9,
                  background: n === 0 ? accent : paper,
                  opacity: n === 0 ? 1 : 0.4,
                }}
              />
            ))}
            <TerminalIcon size={23} style={{ marginLeft: 14 }} />
            {node.label}
          </div>
          <div style={{ ...mono, fontSize: 32, fontWeight: 650, lineHeight: '44px', paddingTop: 48 }}>
            {node.note}
          </div>
        </Panel>
      ))}
      <Panel
        style={{
          ...pos(folder),
          border: edge(active(2)),
          display: 'grid',
          placeContent: 'center',
          textAlign: 'center',
          gap: 8,
        }}
      >
        <div style={{ ...mono, fontSize: 68, lineHeight: '78px', fontWeight: 900 }}>
          {diagram.target.label}
        </div>
        <div style={{ fontSize: 24, lineHeight: '32px', fontWeight: 750 }}>{diagram.target.note}</div>
      </Panel>
      <StickerTag
        rotateDeg={0}
        variant="accent"
        fontSize={28}
        style={{
          ...pos(effect),
          border: edge(false),
          lineHeight: '36px',
          visibility: active(3) ? 'visible' : 'hidden',
        }}
      >
        {shot.caption}
      </StickerTag>
    </>
  );
};

const Metrics = ({ shot, layout, active }: Props & { active: Active }) => {
  const f = useCurrentFrame(),
    cards = shot.cards!;
  const label = current(shot.statusCues, f)?.text;
  const term = current(shot.lineCues, f)?.term;
  const value = (i: number, size: number, unitSize: number) => {
    const card = cards[i];
    return (
      <div
        style={{
          ...row,
          gap: 14,
          alignItems: 'baseline',
          fontWeight: 900,
          letterSpacing: '-0.04em',
          fontSize: size,
          lineHeight: size + 16 + 'px',
          opacity: f >= card.revealAtFrame ? 1 : 0.42,
        }}
      >
        {f >= card.revealAtFrame ? card.value : '—'}
        <span style={{ fontSize: unitSize, letterSpacing: '-0.025em', lineHeight: 1.2 }}>{card.unit}</span>
      </div>
    );
  };
  if (shot.comparison)
    return (
      <Panel variant="ink" style={{ ...pos(layout.cards[0]), border: edge(false), overflow: 'hidden' }}>
        <div style={{ height: 64, lineHeight: '64px', fontSize: 23, fontWeight: 750, paddingLeft: 46 }}>
          {label}
        </div>
        {cards.map((c, i) => (
          <div key={i}>
            {i === 1 && <div style={{ height: 2, background: COLORS.canvas }} />}
            <div
              style={{
                ...row,
                justifyContent: 'space-between',
                boxSizing: 'border-box',
                height: i ? 262 : 216,
                padding: '0 46px',
                background: i ? paper : ink,
                color: active(i) ? accent : i ? ink : paper,
              }}
            >
              <span style={{ fontSize: 36, fontWeight: 820 }}>{c.label}</span>
              {value(i, i ? 118 : 96, 46)}
            </div>
          </div>
        ))}
      </Panel>
    );
  let termIndex = 0;
  return (
    <>
      {cards.map((c, i) => {
        const single = cards.length === 1;
        return (
          <Panel
            key={i}
            variant={c.variant}
            style={{
              ...pos(layout.cards[i]),
              border: edge(active(i)),
              padding: single ? '38px 28px' : '22px 38px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              gap: single ? 14 : 6,
            }}
          >
            {c.icon && (
              <div style={{ position: 'absolute', top: 30, right: 34, opacity: 0.82 }}>
                <BrandLogo name={c.icon} size={single ? 52 : 44} />
              </div>
            )}
            {single && (
              <div style={{ height: 42, fontSize: 27, fontWeight: 700, marginBottom: 10 }}>{label}</div>
            )}
            {single && value(i, 132, c.unit?.length === 1 ? 52 : 48)}
            <div style={{ height: 32, lineHeight: '32px', fontSize: 24, fontWeight: 760 }}>
              {f < c.revealAtFrame && c.pending ? c.pending : c.label}
            </div>
            {!single && value(i, 112, 42)}
            {single && shot.lines && (
              <div
                style={{
                  paddingTop: 24,
                  marginTop: 32,
                  borderTop: '2px solid ' + muted,
                  lineHeight: '28px',
                  fontSize: 20,
                  fontWeight: 650,
                }}
              >
                {shot.lines.map((line, j) => (
                  <div key={j}>
                    {line.map((word, k) => (
                      <span
                        key={k}
                        style={{
                          color: term === termIndex++ && f < cards[0].revealAtFrame ? accent : undefined,
                        }}
                      >
                        {word}
                      </span>
                    ))}
                  </div>
                ))}
              </div>
            )}
          </Panel>
        );
      })}
      {layout.note && (
        <div
          style={{
            ...pos(layout.note),
            fontSize: 24,
            lineHeight: '32px',
            fontWeight: 750,
            textAlign: 'center',
          }}
        >
          {current(shot.summaryCue ? [shot.summaryCue] : [], f)?.text}
        </div>
      )}
    </>
  );
};

export const Editorial = (props: Props) => {
  const { shot, layout, asset } = props;
  const { cue } = useCue(shot);
  const active = (i: number) => cue?.stepIndex === i || !!cue?.extraSteps?.includes(i);
  const m = layout.media;
  return (
    <Scene style={{ gap: layout.gap }}>
      <header style={{ ...row, height: layout.headerHeight, gap: 24, whiteSpace: 'nowrap' }}>
        <h1
          style={{
            width: 1280,
            margin: 0,
            fontSize: 71,
            fontWeight: 900,
            lineHeight: '78px',
            letterSpacing: '-0.048em',
          }}
        >
          {shot.title}
        </h1>
        <div style={{ width: 376, fontSize: 16, fontWeight: 650, color: muted, textAlign: 'right' }}>
          {asset?.sourceLabel ?? shot.relation}
        </div>
      </header>
      {asset && (
        <div style={pos(m)}>
          <AssetFrame asset={asset} width={m.width} height={m.height} />
        </div>
      )}
      {shot.layout === 'terminal-clash' && <Terminals {...props} active={active} />}
      {shot.layout === 'metric-stack' && <Metrics {...props} active={active} />}
      {shot.stickers && <Rail {...props} active={active} />}
    </Scene>
  );
};
