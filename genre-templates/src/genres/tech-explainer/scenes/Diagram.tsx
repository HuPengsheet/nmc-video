import type { Shot } from '../schema';
import type { Chart } from '../diagram-schema';
import { Tower } from '../components/Tower';
import {
  Header,
  T,
  Tag,
  Arrow,
  Dot,
  line,
  box,
  n,
  lerp,
  ramp,
  move,
  ink,
  teal,
  slate,
  border,
  paperCard,
  V,
  G,
  C,
  W,
  N,
  R,
  Die,
  Plate,
  clamp,
} from '../styles/technical-diagrams';
import { size, label, reveal, shade, weight, type Motion } from './motion';
import { illustration, bead } from './Illustrations';
import { focusDrawing } from './Focus';
import { mechanism } from './Mechanisms';

type Panel = Extract<Shot, { kind: 'diagram' }>;
const ax = (v: number) => 140 + 800 * v;
const center = (v: number) => Math.max(270, Math.min(810, v));
// Use one shared interpolation clock for all geometry, including linked series.
function draw(c: Chart, m: Motion) {
  const { old, frame, p, phase, dark, fg, main, alt, detail, faint, minimal } = m;
  if (minimal) {
    const focused = focusDrawing(c, m);
    if (focused) return focused;
  }
  const pulse = 0.5 + 0.5 * Math.sin(frame / 13);
  const contrast = dark ? N : W;
  switch (c.type) {
    case 'tracks': {
      const a = old?.type === c.type ? old : c;
      const gap = Math.min(210, 570 / c.rows.length);
      const pitch =
        522 /
        lerp(Math.max(...a.rows.map((r) => r.cells)), Math.max(...c.rows.map((r) => r.cells)), p);
      return c.rows.map(({ name, value, cells }, j) => {
        const k = weight(a.focus, c.focus, j, p),
          count = lerp(a.rows[j]?.cells ?? 0, cells, p);
        const color = shade(alt, main, k);
        return (
          <g key={j} transform={move(0, 780 + (j - (c.rows.length - 1) / 2) * gap)}>
            <g opacity={k * (0.07 + 0.07 * pulse)}>{box(76, -61, 928, 122, main, 19)}</g>
            <T x={92} a="start" y={14} c={fg} s={size(name, 42, 165)} w={650}>
              {name}
            </T>
            {n(Math.ceil(count)).map((i) => (
              <g
                key={i}
                transform={move(
                  0,
                  (1 - ramp(frame, 2 + i * 1.35 + j * 4, 19)) * -54 -
                    18 * Math.sin(Math.PI * ramp(frame, 9 + i * 1.4 + j * 4, 23)),
                )}
                opacity={
                  ramp(frame, 2 + i * 1.35 + j * 4, 19) * clamp(count - i) * (0.55 + 0.45 * k)
                }
              >
                {box(267 + i * pitch, -32, pitch - 5, 82, faint, 6)}
                {box(267 + i * pitch, -41, pitch - 5, 82, color, 6)}
                {line(274 + i * pitch, -30, 259 + (i + 1) * pitch, -30, W, 2.6)}
              </g>
            ))}
            {label(a.rows[j]?.value, value, p, 900, 16, shade(fg, main, k), 184, 46, true)}
          </g>
        );
      });
    }
    case 'axis': {
      const a = old?.type === c.type ? old : c;
      const x0 = ax(lerp(a.from, c.from, p)),
        x1 = ax(lerp(a.to, c.to, p));
      const x = old?.type === 'axis' ? x1 : lerp(x0, x1, ramp(phase, 0.12, 0.58));
      const start = lerp(a.range?.[0] ?? a.from, c.range?.[0] ?? c.from, p),
        end = lerp(a.range?.[1] ?? a.from, c.range?.[1] ?? c.from, p);
      return (
        <>
          <g opacity={0.19}>{box(ax(start), 719, Math.max(0, 800 * (end - start)), 99, alt, 6)}</g>
          {line(132, 767, 948, 767, fg, 5)}
          {n(Math.max(a.ticks.length, c.ticks.length)).map((j) => {
            const q = a.ticks[j] ?? a.ticks.at(-1)!,
              r = c.ticks[j] ?? c.ticks.at(-1)!;
            const u = ax(lerp(q, r, p));
            return (
              <g key={j} opacity={lerp(+(j < a.ticks.length), +(j < c.ticks.length), p)}>
                {line(
                  u,
                  767 - 25 * ramp(frame, 3 + q * 22, 18),
                  u,
                  767 + 23 * ramp(frame, 3 + q * 22, 18),
                  fg,
                  4,
                )}
              </g>
            );
          })}
          {c.labels.map(([v, txt], j) => (
            <g key={j}>
              {label(
                a.labels[j]?.[1],
                txt,
                p,
                ax(lerp(a.labels[j]?.[0] ?? v, v, p)),
                858,
                fg,
                156,
                39,
                true,
              )}
            </g>
          ))}
          {line(center(x0), minimal ? 481 : 609, x0, 702, alt, minimal ? 2.5 : 4)}
          {reveal(a.source, c.source, p, (v) =>
            minimal ? (
              <T x={center(x0)} y={451} c={fg} s={size(v, 75, 397)} w={570} mono>
                {v}
              </T>
            ) : (
              <Tag x={center(x0)} y={563} w={354} c={alt} color={contrast} s={size(v, 45, 315)}>
                {v}
              </Tag>
            ),
          )}
          <Dot x={x0} y={702} c={alt} r={10} />
          {Math.abs(x - x0) > 26 && (
            <g opacity={ramp(Math.abs(x - x0), 26, 22)}>
              <Arrow x={x0} y={702} X={x} Y={702} c={main} w={5} />
            </g>
          )}
          {line(x, 702, x, 765, main, 4)}
          <circle cx={x} cy={767} r={23 + 11 * pulse} fill={main} opacity={0.22} />
          {bead(
            x,
            767 - 99 * (1 - ramp(frame, 4, 23)) - 26 * Math.sin(Math.PI * ramp(frame, 27, 13)),
            main,
            17,
            ramp(frame, 27, 21),
          )}
          {Math.abs(x0 - x) > 18 &&
            n(3).map((j) => {
              const t = (frame / 61 + j / 3) % 1;
              return (
                <g key={j} opacity={Math.sin(t * Math.PI)}>
                  {bead(lerp(x0, x, t), 702, main, 7)}
                </g>
              );
            })}
          {line(x1, 882, center(x1), minimal ? 1042 : 941, main, minimal ? 2.5 : 4)}
          {reveal(a.target, c.target, p, (v) =>
            minimal ? (
              <T x={center(x1)} y={1132} c={main} s={size(v, 80, 385)} w={660} mono>
                {v}
              </T>
            ) : (
              <Tag x={center(x1)} y={989} w={372} c={main} color={contrast} s={size(v, 47, 335)}>
                {v}
              </Tag>
            ),
          )}
        </>
      );
    }
    case 'fields': {
      const a = old?.type === c.type ? old : c;
      const total = c.parts.reduce((s, v) => s + v[1], 0),
        width = 850 / total;
      let start = 115;
      return (
        <>
          {c.parts.map(([name, count], j) => {
            const x = start;
            start += count * width;
            const color = dark ? [R, G, C][j] : [R, V, teal][j];
            const k = lerp(
              +(a.focus === j || a.focus >= a.parts.length),
              +(c.focus === j || c.focus >= c.parts.length),
              p,
            );
            return (
              <g key={j} transform={move(x, -13 * k)}>
                {n(count).map((i) => (
                  <g
                    key={i}
                    transform={move(i * width, (1 - ramp(frame, 3 + j * 6 + i * 3, 23)) * 110)}
                    opacity={(dark ? 0.45 + 0.55 * k : 1) * ramp(frame, 3 + j * 6 + i * 3, 23)}
                  >
                    {dark
                      ? box(4, 617, width - 9, 120, color, 12)
                      : paperCard(
                          4,
                          617,
                          width - 9,
                          120,
                          12,
                          shade(W, shade(W, color, 0.18), k),
                          shade(border, color, k),
                          3,
                        )}
                    {box(10, 628, width - 21, 7, '#ffffff66', 3)}
                    <T x={width / 2} y={697} c={dark ? N : ink} s={47} w={700}>
                      {name[0]}
                    </T>
                  </g>
                ))}
                {line(8, 586, width * count - 10, 586, color, 4)}
                <T
                  x={(count * width) / 2}
                  y={560}
                  s={size(name, 39, count * width - 8)}
                  c={fg}
                  w={650}
                >
                  {name}
                </T>
              </g>
            );
          })}
          {line(140, 922, 940, 922, fg, 5)}
          {c.ticks.map((v, j) => {
            const x = ax(lerp(a.ticks[j] ?? v, v, p));
            const h = 28 + 10 * Math.sin(frame / 16 + v * 7);
            const drop = ramp(frame, 25 + v * 24, 23);
            return (
              <g key={j} opacity={drop}>
                <g opacity={1 - drop}>{line(x, 748, x, 922, detail, 2, '5 8')}</g>
                {line(x, 922 - h, x, 944, main, 4)}
                {bead(x, lerp(754, 902 - h, drop), main, 6)}
              </g>
            );
          })}
          {c.ends.map((v, j) => (
            <T
              key={j}
              x={j ? 956 : 124}
              y={1034}
              a={j ? 'end' : 'start'}
              c={detail}
              s={size(v, 39, 397)}
            >
              {v}
            </T>
          ))}
        </>
      );
    }
    case 'blocks': {
      const a = old?.type === c.type ? old : c;
      const { columns, rows, groups, bits = 0 } = c;
      const pitch = 860 / columns,
        h = (minimal ? 543 : 366) / rows;
      const geometry = (j: number, g: number) => {
        const group = Math.floor((j * g) / columns);
        return { x: 110 + j * pitch + (group - (g - 1) / 2) * 12, w: pitch - 10, group };
      };
      const headers = (g: number, text: string) =>
        n(g).map((j) => {
          const w = 860 / g,
            x = 110 + w * j + (j - (g - 1) / 2) * 12,
            color = j % 2 ? alt : main;
          const cx = x + w / 2;
          return (
            <g key={j}>
              {!minimal && box(x + 4, 515, w - 8, 84, color, 15)}
              <T
                x={cx}
                y={571}
                s={size(text, minimal ? 59 : 43, w - 32)}
                c={minimal ? fg : contrast}
                w={670}
              >
                {text}
              </T>
              {line(cx, 599, cx, 654, color, 4)}
              {line(x + pitch / 2, 654, x + w - pitch / 2, 654, color, 4)}
              {n(columns / g).map((k) => (
                <g key={k}>
                  {line(x + (k + 0.5) * pitch, 654, x + (k + 0.5) * pitch, 690, color, 4)}
                </g>
              ))}
            </g>
          );
        });
      return (
        <>
          {groups === a.groups ? (
            reveal(a.legend, c.legend, p, (v) => <g>{headers(groups, v)}</g>)
          ) : (
            <>
              <g opacity={1 - ramp(p, 0, 0.56)} transform={move(0, -18 * p)}>
                {headers(a.groups, a.legend)}
              </g>
              <g opacity={ramp(p, 0.36, 0.64)} transform={move(0, 18 * (1 - p))}>
                {headers(groups, c.legend)}
              </g>
            </>
          )}
          {n(rows * columns).map((k) => {
            const j = k % columns,
              row = Math.floor(k / columns),
              u = geometry(j, a.groups),
              v = geometry(j, groups);
            const col = (g: number, s?: number) =>
              s === k ? R : minimal ? (g % 2 ? main : '#343a41') : g % 2 ? alt : main;
            const color = shade(col(u.group, a.special), col(v.group, c.special), p);
            const active = lerp(+(a.special === k), +(c.special === k), p);
            const highlight = lerp(
              +(
                a.special !== undefined &&
                Math.floor(((a.special % columns) * a.groups) / columns) === u.group
              ),
              +(
                c.special !== undefined &&
                Math.floor(((c.special % columns) * groups) / columns) === v.group
              ),
              p,
            );
            return (
              <g
                key={k}
                opacity={ramp(frame, 3 + row * 2 + j * 1.7, 21)}
                transform={move(
                  lerp(u.x, v.x, p) + (v.group - (groups - 1) / 2) * 8 * Math.sin(p * Math.PI),
                  690 +
                    row * h -
                    (1 - ramp(frame, 3 + row * 2 + j * 1.7, 21)) * 143 -
                    10 * Math.sin(Math.PI * ramp(frame, 24 + row * 2 + j * 1.7, 13)),
                )}
              >
                <g
                  opacity={
                    (minimal ? 0.87 : 0.75) +
                    0.1 * Math.sin(frame / 13 - row * 0.64 - j * 0.23) +
                    active * 0.15
                  }
                >
                  {box(5, 4, pitch - 10, h - 8, color, 6)}
                  {line(11, 10, pitch - 11, 10, '#ffffff66', 3)}
                </g>
                <g opacity={highlight * 0.5}>{box(4, 3, pitch - 8, h - 6, 'none', 6, R, 3)}</g>
                {n(bits).map((b) => (
                  <g key={b}>
                    {line(
                      (pitch * (b + 1)) / (bits + 1),
                      h * 0.36,
                      (pitch * (b + 1)) / (bits + 1),
                      h * 0.64,
                      contrast,
                      4,
                    )}
                  </g>
                ))}
              </g>
            );
          })}
        </>
      );
    }
    case 'signal': {
      const a = old?.type === c.type ? old : c;
      const pitch = 836 / c.upper.length;
      const ref = c.marker ?? a.marker,
        mark = ref === undefined ? 0 : lerp(a.marker ?? ref, c.marker ?? ref, p);
      const mx = (mark + 0.5) * pitch;
      return (
        <g transform={move(122, 0)}>
          {[c.upper, c.lower].map((values, j) => {
            const prev = j ? a.lower : a.upper,
              color = minimal ? '#363c43' : j ? alt : main;
            return (
              <g key={j} transform={move(0, minimal ? 560 + j * 510 : 742 + j * 331)}>
                {reveal(a.names[j], c.names[j], p, (v) => (
                  <T
                    x={0}
                    y={minimal ? -357 : -210}
                    a="start"
                    c={fg}
                    s={size(v, minimal ? 56 : 41, 820)}
                    w={640}
                  >
                    {v}
                  </T>
                ))}
                {!dark && !minimal && paperCard(-12, -197, 860, 202, 12, W, border, 2)}
                {line(0, 0, 836, 0, detail, 3)}
                {c.conserveProduct && j === 0 && (
                  <g opacity={Math.sin(p * Math.PI)}>
                    {line(mx, 16, mx, 121, alt, 4, '6 8')}
                    {bead(mx, 16 + 105 * p, main, 12)}
                  </g>
                )}
                {values.map((v, k) => {
                  const prior = prev[k] ?? 0;
                  const value =
                      c.conserveProduct && prior > 0 && v > 0
                        ? prior * Math.pow(v / prior, p)
                        : lerp(prior, v, p),
                    h =
                      value *
                      (minimal ? 313 : 189) *
                      ramp(frame, 1 + (12 * k) / values.length + j * 4, 18);
                  const focus = ref === undefined ? 0 : Math.max(0, 1 - Math.abs(mark - k));
                  const fill = shade(
                    minimal && focus > 0 ? shade(color, j ? teal : main, focus) : color,
                    R,
                    ramp(value, c.threshold - 0.015, 0.04),
                  );
                  return (
                    <g key={k}>
                      {box(k * pitch + 2, -h, pitch - 4, h, fill, Math.min(6, pitch / 4))}
                      <g
                        opacity={
                          (dark ? 0.16 : 0.08) * (0.5 + 0.5 * Math.sin(frame / 14 - k * 0.35))
                        }
                      >
                        {box(k * pitch + 2, -h, pitch - 4, h, W, 5)}
                      </g>
                      {focus > 0 && (
                        <g opacity={focus}>
                          {!dark && line(mx, minimal ? -328 : -194, mx, 12, W, 6, '7 8')}
                          {line(mx, minimal ? -328 : -194, mx, 12, fg, 3, '7 8')}
                          <circle
                            cx={mx}
                            cy={-h}
                            r={9 + 3 * pulse}
                            fill={R}
                            stroke={fg}
                            strokeWidth={3}
                          />
                        </g>
                      )}
                    </g>
                  );
                })}
              </g>
            );
          })}
        </g>
      );
    }
    case 'chain': {
      const a = old?.type === c.type ? old : c,
        dx = 876 / c.nodes.length;
      return c.nodes.map(([name, value], j) => {
        const k = weight(a.focus, c.focus, j, p);
        return (
          <g key={j} transform={move(102 + (j + 0.5) * dx, 0)}>
            {j < c.nodes.length - 1 && (
              <Arrow x={dx * 0.32} y={766} X={dx * 0.68} Y={766} c={alt} w={5} />
            )}
            {label(a.nodes[j]?.[0], name, p, 0, 588, fg, dx - 12)}
            <g transform={move(0, 762 - 30 * k)}>
              <Plate w={dx * 0.7} p={dark ? 5 : 7} h={30} y={46} />
              <Die w={dx * 0.65} p={1} glint={frame / 17} />
              <g opacity={k}>
                <Die w={dx * 0.65} p={dark ? 2 : 6} glint={frame / 17} />
              </g>
            </g>
            {label(a.nodes[j]?.[1], value, p, 0, 1005, shade(fg, main, k), dx - 12)}
          </g>
        );
      });
    }
    case 'transfer': {
      const a = old?.type === c.type ? old : c;
      const lanes = lerp(a.lanes, c.lanes, p);
      return (
        <>
          {label(a.bus, c.bus, p, 540, 521, alt, 840)}
          <g opacity={1 - p}>
            <Tower dark={dark} x={244} y={820} bits={a.layers} t={frame / 24} z={0.74} />
          </g>
          <g opacity={p}>
            <Tower dark={dark} x={244} y={820} bits={c.layers} t={frame / 24} z={0.74} />
          </g>
          <g transform={move(833, 806)}>
            <Plate w={330} p={dark ? 5 : 7} h={33} />
            <Plate y={-24} w={310} p={dark ? 3 : 7} />
            <Die y={-64 - 14 * Math.sin(frame / 20)} w={267} p={dark ? 2 : 6} glint={frame / 20} />
          </g>
          {n(Math.ceil(lanes)).map((j) => (
            <g
              key={j}
              opacity={clamp(lanes - j)}
              transform={move(0, 782 + (j - (lanes - 1) / 2) * 45)}
            >
              <Arrow x={425} X={646} y={0} Y={0} c={alt} w={4} />
              {box(425 + 160 * ((frame / 36 + j * 0.13) % 1), -14, 32, 28, main, 5)}
            </g>
          ))}
          {label(a.left, c.left, p, 245, 1041, fg, 355)}
          {label(a.right, c.right, p, 833, 1041, fg, 355)}
        </>
      );
    }
    default:
      return mechanism(c, m) ?? illustration(c, m);
  }
}
export function Diagram({ s, frame }: { s: Panel; frame: number }) {
  const starts = s.beats.map((b) => s.cues[b.cue].at);
  const i = Math.max(0, starts.filter((f) => f <= frame).length - 1);
  const b = s.beats[i],
    prev = s.beats[i - 1],
    c = b.chart,
    old = prev?.chart;
  const t = frame - starts[i],
    length = (starts[i + 1] ?? s.frames) - starts[i];
  const same = old?.type === c.type;
  const p = prev
    ? ramp(
        t,
        0,
        Math.max(1, Math.min(length - 1, same ? Math.max(15, Math.min(41, length * 0.62)) : 12)),
      )
    : 1;
  const q = prev ? ramp(t, 0, Math.max(1, Math.min(12, length - 1))) : 1;
  // Keep reference grids stationary for paired measurements. On reading-heavy
  // shots push in on the illustration only, leaving captions and titles fixed.
  const push = ![
    'signal',
    'ranking',
    'capacity-fit',
    'blocks',
    'tracks',
    'bandwidth-pipe',
    'transfer',
    'mma-matrix',
  ].includes(s.beats[0].chart.type);
  const zoom = push ? lerp(0.952, 1.022, frame / Math.max(1, s.frames - 1)) : 1;
  const dark = s.dark;
  const minimal = !!s.minimal && !dark;
  const m = {
    minimal,
    old,
    frame,
    phase: t / length,
    p,
    dark,
    fg: dark ? W : ink,
    main: dark ? G : V,
    alt: dark ? C : teal,
    detail: dark ? '#c6c0e2' : slate,
    faint: dark ? '#504979' : border,
  };
  const anchor = s.title ?? b.equation;
  const custom =
    (c.type === 'bandwidth-pipe' && !c.comparisons) ||
    ['transfer', 'capacity-fit', 'mma-matrix', 'tracks', 'ranking'].includes(c.type);
  const cx =
    c.type === 'blocks' ? 880 : c.type === 'signal' ? 645 : c.type === 'layer-cascade' ? 790 : 780;
  const cy = c.type === 'blocks' ? (anchor ? 735 : 650) : anchor ? 747 : 648;
  const wide = [
    'fields',
    'axis',
    'snap',
    'sorter',
    'signal',
    'graduations',
    'assembly',
    'offset',
    'apportion',
    'loupe',
    'layer-cascade',
  ].includes(c.type);
  const scale = minimal ? (custom ? 1 : (wide ? 1.11 : 1.045) * zoom) : zoom;
  const placement =
    minimal && custom
      ? ''
      : `translate(540 ${minimal ? cy : 780}) scale(${scale}) translate(-540 -${minimal ? cx : 780})`;
  return (
    <>
      {minimal ? (
        anchor &&
        reveal(s.title ?? prev?.equation, anchor, q, (v) => (
          <T x={78} a="start" y={215} s={size(v, 112, 925)} c={m.fg} w={640} mono>
            {v}
          </T>
        ))
      ) : (
        <>
          {(s.title || s.overline) && (
            <Header top={s.overline ?? ''} title={s.title ?? ''} dark={dark} />
          )}
          {b.equation &&
            label(
              prev?.equation,
              b.equation,
              q,
              540,
              420,
              m.main,
              895,
              61,
              /[=×÷]/.test(b.equation),
            )}
        </>
      )}
      <g transform={placement}>
        {old && !same && p < 1 && (
          <g opacity={1 - p} transform={move(0, -22 * p)}>
            {draw(old, { ...m, old: undefined, phase: 1, p: 1 })}
          </g>
        )}
        <g opacity={same ? 1 : p} transform={move(0, same ? 0 : 22 * (1 - p))}>
          {draw(c, m)}
        </g>
      </g>
      {!minimal && b.note && label(prev?.note, b.note, q, 540, 1214, m.fg, 890, 48)}
    </>
  );
}
