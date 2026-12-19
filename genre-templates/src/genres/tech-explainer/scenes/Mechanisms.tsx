import { bead } from './Illustrations';
import type { Chart } from '../diagram-schema';
import { label, shade, size, weight, type Motion } from './motion';
import {
  clamp,
  T,
  box,
  line,
  n,
  move,
  ramp,
  lerp,
  Arrow,
  Dot,
  Tag,
  R,
  G,
  paperCard,
  wash,
  border,
  W,
  N,
} from '../styles/technical-diagrams';

export function mechanism(c: Chart, m: Motion) {
  const { old, frame, p, dark, minimal, fg, main, alt, faint, detail } = m;
  const contrast = dark ? N : W;
  const pulse = 0.5 + 0.5 * Math.sin(frame / 12);
  switch (c.type) {
    case 'capacity-fit': {
      const a = old?.type === c.type ? old : c;
      const cap = lerp(a.limit / a.max, c.limit / c.max, p);
      const fill = lerp(a.amount / a.max, c.amount / c.max, p);
      const width = 832;
      const x = 124 + width * cap;
      return (
        <>
          <g transform={move(100, 533)}>
            {dark
              ? box(0, 0, 880, 485, '#22243b', 32, detail, 4)
              : paperCard(0, 0, 880, 485, 32, wash, border, 3)}
            {n(26).map((j) => (
              <g key={j}>{box(102 + 25 * j, 486, 16, 27, dark ? G : detail, 2)}</g>
            ))}
            {n(4).map((j) => (
              <circle
                key={j}
                cx={j % 2 ? 854 : 26}
                cy={j > 1 ? 458 : 26}
                r={8}
                stroke={detail}
                strokeWidth={3}
                fill="none"
              />
            ))}
            {[177, 410].map((cx, j) => (
              <g key={j} transform={move(cx, 140)}>
                <circle r={104} fill={dark ? N : W} stroke={detail} strokeWidth={4} />
                <g transform={`rotate(${frame * (j ? 1.2 : -1.2)})`}>
                  {n(9).map((k) => (
                    <path
                      key={k}
                      d="M0 -20 Q-46 -51 -15 -92 Q22 -90 34 -68 Q7 -68 11 -23Z"
                      transform={`rotate(${k * 40})`}
                      fill={j ? alt : main}
                      opacity={dark ? 0.73 : 0.9}
                    />
                  ))}
                </g>
                <circle r={22} fill={faint} stroke={fg} strokeWidth={3} />
              </g>
            ))}
            <T x={675} y={124} s={size(c.name, 43, 305)} w={650} c={fg}>
              {c.name}
            </T>
            <T x={675} y={194} s={46} w={700} c={alt}>
              {c.limit} {c.unit}
            </T>
          </g>
          {box(124, 842, width * cap, 102, 'none', 12, alt, 5)}
          {n(36).map((j) => {
            const a = j / 36;
            const w = clamp((fill - a) * 36);
            const spill = a >= cap;
            const rise = ramp(frame, 4 + j * 0.68, 24);
            const bounce = Math.sin(Math.PI * ramp(frame, 28 + j * 0.68, 15));
            const dy = spill ? -24 - 10 * Math.sin(frame / 9 - j * 0.38) : -8 * bounce;
            const offset = (1 - rise) * 63 + dy;
            return (
              <g key={j} transform={move(126 + (j * 832) / 36, 850 + offset)} opacity={rise}>
                {w > 0 && (
                  <>
                    {box(
                      0,
                      7,
                      19 * w,
                      86,
                      dark ? (spill ? '#97382e' : '#b97914') : shade(spill ? R : main, fg, 0.28),
                      4,
                    )}
                    {box(0, 0, 19 * w, 86, spill ? R : main, 4)}
                    {line(4 * w, 9, 15 * w, 9, dark ? fg : W, 3)}
                  </>
                )}
              </g>
            );
          })}
          {line(x, 818, x, 960, fg, 4, '7 9')}
          <T x={540} y={1112} s={44} c={fill > cap ? (dark ? R : fg) : alt} w={670}>
            {Math.round(fill * c.max)} {c.unit} {fill > cap ? '＞' : '≤'} {c.limit} {c.unit}
          </T>
        </>
      );
    }
    case 'formula-step': {
      const a = old?.type === c.type ? old : c;
      const count = c.steps.length,
        gap = Math.min(186, 550 / count);
      const focus = lerp(a.focus, c.focus, p);
      const at = (j: number) => 780 + (j - focus / 2) * gap;
      const frameWidth = (v: string) =>
        Math.min(
          900,
          Math.max(
            470,
            Array.from(v).reduce((s, t) => s + (/[\x00-\x7f]/.test(t) ? 42 : 62), 100),
          ),
        );
      const w = lerp(frameWidth(a.steps[a.focus]), frameWidth(c.steps[c.focus]), p);
      return (
        <>
          <g transform={move(540, at(focus))}>
            <g opacity={0.09 + 0.03 * pulse}>{box(-w / 2, -61, w, 122, main, 23)}</g>
            <g opacity={Math.pow(Math.cos(focus * Math.PI), 6)}>
              {box(-w / 2, -61, w, 122, 'none', 23, main, 3)}
            </g>
          </g>
          {c.steps.map((v, j) => {
            const k = weight(a.focus, c.focus, j, p),
              show = ramp(focus, j - 0.97, 0.96);
            return (
              <g
                key={j}
                transform={move(540, at(j) + 22 * (1 - show), 0.95 + 0.05 * k)}
                opacity={j === 0 ? 1 : show}
              >
                {j > 0 && (
                  <g opacity={0.68}>
                    {line(-10, -gap / 2 - 6, 0, -gap / 2 + 3, detail, 4)}
                    {line(0, -gap / 2 + 3, 10, -gap / 2 - 6, detail, 4)}
                  </g>
                )}
                {label(
                  a.steps[j],
                  v,
                  p,
                  0,
                  21,
                  shade(fg, main, k),
                  Math.min(847, frameWidth(v) - 36),
                  60 + 8 * k,
                  true,
                )}
              </g>
            );
          })}
        </>
      );
    }
    case 'bandwidth-pipe': {
      const a = old?.type === c.type ? old : c;
      const amount = lerp(a.packets, c.packets, p),
        busy = lerp(a.busy, c.busy, p);
      if (c.comparisons) {
        const count = Math.max(...c.comparisons.map((r) => r[1]));
        const clock = (frame / 8) % (count / 2 + 5);
        return (
          <>
            <T x={231} y={minimal ? 405 : 534} c={detail} s={minimal ? 48 : 39} w={660}>
              {c.pool}
            </T>
            <T x={539} y={minimal ? 405 : 534} c={detail} s={minimal ? 48 : 39} w={660}>
              {c.bus}
            </T>
            <T x={853} y={minimal ? 405 : 534} c={detail} s={minimal ? 48 : 39} w={660}>
              {c.core}
            </T>
            {c.comparisons.map(([name, num, time], j) => {
              const y = minimal ? 565 + 268 * j : 649 + 180 * j;
              const k = lerp(+(a.packets === num), +(c.packets === num), p);
              const color = shade(minimal ? '#40454b' : alt, main, k);
              return (
                <g key={j} transform={move(0, y)}>
                  {!dark && paperCard(83, -82, 914, 164, 19, W, shade(border, main, k))}
                  <g opacity={(dark ? 0.12 : 0.055) * k}>{box(83, -83, 914, 166, main, 19)}</g>
                  <T x={202} y={-26} c={fg} s={39} w={640}>
                    {name}
                  </T>
                  {n(num).map((i) => (
                    <g key={i} opacity={0.23 + 0.77 * (1 - ramp(clock, Math.floor(i / 2), 0.32))}>
                      {box(113 + (i % 8) * 23, Math.floor(i / 8) * 33, 19, 27, color, 5)}
                    </g>
                  ))}
                  {n(3).map((r) => (
                    <g key={r}>{line(330, -57 + 57 * r, 739, -57 + 57 * r, detail, 3)}</g>
                  ))}
                  {n(num).map((i) => {
                    const q = clock - Math.floor(i / 2);
                    return (
                      <g key={i} opacity={ramp(q, 0, 0.24) * (1 - ramp(q, 3.55, 0.45))}>
                        {box(
                          Math.max(332, Math.min(699, 331 + 93 * q)),
                          (i % 2) * 57 - 46,
                          38,
                          35,
                          color,
                          6,
                        )}
                      </g>
                    );
                  })}
                  {box(775, -58, 182, 116, dark ? 'none' : W, 13, color, 4)}
                  <g opacity={(dark ? 1 : 0.28) * (0.08 + 0.15 * ramp(clock, num / 2 + 2, 0.8))}>
                    {box(775, -58, 182, 116, color, 13)}
                  </g>
                  <T x={866} y={15} w={670} c={color} s={size(time, 44, 156)}>
                    {time}
                  </T>
                </g>
              );
            })}
          </>
        );
      }
      const x = 209,
        y = 786;
      return (
        <>
          <T y={562} s={45} w={670} c={alt}>
            {c.bus}
          </T>
          {n(3).map((j) => (
            <g key={j}>{line(313, 698 + 88 * j, 764, 698 + 88 * j, detail, 6)}</g>
          ))}
          {n(4).map((j) => (
            <g key={j}>{line(352 + j * 110, 705, 352 + j * 110, 866, faint, 3, '6 9')}</g>
          ))}
          {n(16).map((j) => {
            const k = Math.floor(j / 2),
              pos = (frame / 16 - k + 12) % 12;
            return (
              <g
                key={j}
                opacity={
                  Math.min(1, Math.max(0, amount - j)) * ramp(pos, 0, 0.55) * (1 - ramp(pos, 6, 1))
                }
                transform={move(314 + pos * 62, 742 + 88 * (j % 2))}
              >
                {box(-24, -24, 48, 48, main, 8)}
                {line(-14, -13, 13, -13, contrast, 4)}
              </g>
            );
          })}
          {dark
            ? box(x - 119, y - 177, 238, 354, '#282742', 20, detail, 4)
            : paperCard(x - 119, y - 177, 238, 354, 20)}
          {n(16).map((j) => (
            <g key={j} opacity={0.19 + 0.81 * Math.min(1, Math.max(0, amount - j))}>
              {box(x - 96 + (j % 4) * 50, y + 113 - Math.floor(j / 4) * 90, 41, 64, main, 8)}
            </g>
          ))}
          {n(10).map((k) => (
            <g key={k}>
              {line(756 + k * 22, 636, 756 + k * 22, 934, alt, 7)}
              {line(720, 686 + k * 22, 991, 686 + k * 22, alt, 7)}
            </g>
          ))}
          {dark
            ? box(737, 655, 239, 260, '#26213c', 18, detail, 4)
            : paperCard(737, 655, 239, 260, 18)}
          {n(16).map((j) => (
            <g
              key={j}
              opacity={
                0.16 +
                (0.68 + 0.15 * Math.cos(j + frame / 6)) * Math.min(1, Math.max(0, busy * 16 - j))
              }
            >
              {box(752 + (j % 4) * 54, 675 + Math.floor(j / 4) * 56, 47, 48, alt, 5)}
            </g>
          ))}
          {label(a.pool, c.pool, p, x, 1049, fg, 295, 44)}
          <T x={855} y={1049} c={fg} w={640} s={size(c.core, 44, 295)}>
            {c.core}
          </T>
          {label(a.status, c.status, p, 540, 1049, main, 290, 39)}
        </>
      );
    }
    case 'mma-matrix': {
      const a = old?.type === c.type ? old : c;
      const mult = lerp(a.copies, c.copies, p);
      const cycle = frame / 59,
        row = Math.floor(cycle) % 4,
        col = (Math.floor(cycle) + 1) % 4;
      const t = cycle % 1;
      const activeLine = (i: number, j: number) => (j === 1 ? i === col : i === row);
      return (
        <>
          {c.operands.map((v, j) => {
            const x = 181 + j * 239;
            const active = weight(a.focus, c.focus, j, p),
              color = j === 3 ? main : alt;
            return (
              <g key={j} transform={move(x, 729 - 10 * active)}>
                {label(a.operands[j], v, p, 0, -143, fg, 200, 42)}
                {!dark && paperCard(-92, -99, 184, 198, 12)}
                <g opacity={0.35 + 0.65 * active}>
                  {box(-92, -99, 184, 198, 'none', 12, color, 4)}
                </g>
                {n(64).map((k) => {
                  const row = Math.floor(k / 8),
                    col = k % 8;
                  const selected =
                    j < 2
                      ? activeLine(Math.floor((j ? col : row) / 2), j)
                      : Math.floor(row / 2) === Math.floor(cycle) % 4 &&
                        Math.floor(col / 2) === (Math.floor(cycle) + 1) % 4;
                  const u = Math.min(1, Math.max(0, mult - 1)),
                    v = Math.min(1, Math.max(0, (mult - 2) / 2));
                  const glow = Math.pow(
                    Math.max(0, Math.cos((j === 1 ? col : row) * 0.8 - frame / 10)),
                    4,
                  );
                  return (
                    <g
                      key={k}
                      opacity={
                        (selected ? 1 : 0.4 + 0.18 * active + 0.24 * glow) *
                        ramp(frame, (row + col) * 0.9 + j * 3, 13)
                      }
                    >
                      {box(
                        -80 + col * 20 + (col % 2 ? u * 2 : 0),
                        -88 + row * 22 + (row % 2 ? v * 2 : 0),
                        20 - (col % 2 ? 3 : 2 * u),
                        22 - (row % 2 ? 3 : 2 * v),
                        selected ? (dark ? (j === 3 ? main : fg) : j === 3 ? R : main) : color,
                        1,
                      )}
                    </g>
                  );
                })}
                {j < 3 && (
                  <T x={119} y={16} c={fg} w={600} s={48}>
                    {['×', '+', '='][j]}
                  </T>
                )}
              </g>
            );
          })}
          {[0, 1, 2].map((j) => {
            const x = 181 + j * 239 + (j ? (col - 1.5) * 40 : 0),
              y = 849;
            const X = 898 + (col - 1.5) * 40;
            const u = ramp(t, j * 0.09, 0.7 - j * 0.09);
            return (
              <g key={j} opacity={Math.sin(Math.PI * u)}>
                <path
                  d={`M${x} ${y} Q${(x + X) / 2} 980 ${X} ${y}`}
                  stroke={j === 2 ? main : alt}
                  fill="none"
                  strokeWidth={3}
                  strokeDasharray="6 10"
                  opacity=".7"
                />
                {bead(lerp(x, X, u), y + 262 * u * (1 - u), j === 2 ? main : alt, 10)}
              </g>
            );
          })}
          <g opacity={Math.sin(Math.PI * ramp(t, 0.7, 0.3))}>
            {bead(
              898 + (col - 1.5) * 40,
              729 + (row - 1.5) * 44 - 10 * weight(a.focus, c.focus, 3, p),
              fg,
              13,
              ramp(t, 0.7, 0.3),
            )}
          </g>
          {n(4).map((k) => {
            const x = 540 + (k - (mult - 1) / 2) * 167;
            return (
              <g
                key={k}
                opacity={clamp(mult - k)}
                transform={move(
                  x,
                  1017 - 65 * Math.sin(Math.PI * clamp(mult - k)),
                  0.92 * clamp(mult - k),
                )}
              >
                {dark
                  ? box(-68, -68, 136, 136, 'none', 13, main, 4)
                  : paperCard(-68, -68, 136, 136, 13, W, main, 3)}
                {n(16).map((h) => (
                  <g key={h} opacity={0.65 + 0.3 * Math.sin(frame / 9 + Math.floor(h / 4))}>
                    {box(-55 + (h % 4) * 28, -55 + Math.floor(h / 4) * 28, 25, 25, main, 3)}
                  </g>
                ))}
              </g>
            );
          })}
        </>
      );
    }
    case 'ranking': {
      const a = old?.type === c.type ? old : c;
      const floor = c.min ?? 0;
      const base = minimal ? 1010 : 944,
        extent = minimal ? 624 : 322;
      const scores = c.scores.map(([, s], j) => lerp(a.scores[j][1], s, p));
      return (
        <>
          {!dark &&
            [333, 747].map((x) => (
              <g key={x}>
                {paperCard(
                  x - 114,
                  base - extent,
                  228,
                  extent,
                  minimal ? 1 : 15,
                  minimal ? W : wash,
                )}
              </g>
            ))}
          {line(135, base, 945, base, detail, 4)}
          {floor > 0 && (
            <>
              <T x={166} y={base - 10} c={detail} s={35} mono>
                {floor}
              </T>
              {line(133, base - extent, 947, base - extent, faint, 2, '8 8')}
              <T x={166} y={base - extent - 8} c={detail} s={35} mono>
                {c.max}
              </T>
            </>
          )}
          {c.scores.map(([name], j) => {
            const x = 333 + j * 414,
              val = scores[j],
              h = ((extent * (val - floor)) / (c.max - floor)) * ramp(frame, 4 + 3 * j, 21);
            const k = ramp(val - scores[1 - j], -0.024, 0.048),
              color = shade(minimal ? '#40454b' : alt, main, k);
            return (
              <g key={j}>
                {box(x - 110, base - h, 220, h, color, minimal ? 1 : 14)}
                <g
                  opacity={minimal ? 0 : k * ramp(frame, 22, 12)}
                  transform={move(x, 804 - h + 6 * Math.sin(frame / 12))}
                >
                  <path d="M-39 -22 L-19 -8 L0 -33 L19 -8 L39 -22 L30 10 H-30Z" fill={main} />
                  {line(-28, 19, 28, 19, main, 5)}
                </g>
                <g opacity={dark ? 0.1 + 0.22 * pulse : 0.05 + 0.1 * pulse}>
                  {box(x - 94, base + 17 - h, 188, Math.max(0, h - 36), contrast, 8)}
                </g>
                <T x={x} y={base - 33 - h} c={color} mono s={minimal ? 74 : 58} w={700}>
                  {val.toFixed(2)}
                </T>
                <T x={x} y={base + 90} c={fg} w={650} s={minimal ? 64 : 47}>
                  {name}
                </T>
              </g>
            );
          })}
          {!minimal && label(a.step, c.step, p, 540, 1110, main, 800, 41)}
        </>
      );
    }
    case 'layer-cascade': {
      const a = old?.type === c.type ? old : c;
      const dx = 820 / (c.layers.length - 1),
        k = lerp(a.focus, c.focus, p);
      return (
        <>
          {c.layers.map(([name, v], j) => {
            const x = 130 + j * dx,
              y = minimal ? 990 - 530 * v : 924 - 260 * v;
            const active = ramp(k, j - 0.9, 0.9);
            const next = c.layers[j + 1];
            const color =
              c.accent === j
                ? R
                : minimal
                  ? shade('#bfc3c5', '#373d44', active)
                  : j % 2
                    ? alt
                    : main;
            return (
              <g key={j}>
                {next &&
                  n(2).map((i) => {
                    const tick = ((frame / 117 + i / 2) % 1) * (c.layers.length - 1) - j;
                    if (tick <= 0 || tick >= 1) return null;
                    return (
                      <g key={i} opacity={0.75}>
                        {bead(
                          x + dx * tick,
                          lerp(y, minimal ? 990 - 530 * next[1] : 924 - 260 * next[1], tick),
                          fg,
                          8 + (9 * (j + tick)) / c.layers.length,
                        )}
                      </g>
                    );
                  })}
                <g opacity={dark ? 0.38 + 0.62 * active : 0.79 + 0.21 * active}>
                  {n(3).map((i) => (
                    <g key={i}>
                      {box(
                        x - 54 + i * 7,
                        (minimal ? 1054 : 923) - i * (15 + 8 * active) - 14 * active,
                        108,
                        42,
                        color,
                        8,
                        dark ? fg : W,
                        2,
                      )}
                    </g>
                  ))}
                  {line(x, y, x, minimal ? 1000 : 884, color, 4, '4 8')}
                  {next &&
                    line(
                      x,
                      y,
                      x + dx,
                      minimal ? 990 - 530 * next[1] : 924 - 260 * next[1],
                      color,
                      5,
                    )}
                  <Dot x={x} y={y} c={color} r={13 + Math.sin(frame / 12 + j) * 3} />
                  <T
                    x={x}
                    y={y - 47}
                    stroke={minimal ? '#f9f9f6' : 'none'}
                    strokeWidth={minimal ? 14 : 0}
                    paintOrder="stroke"
                    s={size(name, 41, Math.min(dx, 165))}
                    c={fg}
                    w={650}
                  >
                    {name}
                  </T>
                </g>
                {next && (
                  <g opacity={ramp(k, j, 0.25) * (1 - ramp(k, j + 0.8, 0.2))}>
                    <Dot
                      x={x + dx * (k - j)}
                      y={lerp(y, minimal ? 990 - 530 * next[1] : 924 - 260 * next[1], k - j)}
                      c={fg}
                      r={12}
                    />
                  </g>
                )}
              </g>
            );
          })}
        </>
      );
    }
    case 'tradeoff': {
      const a = old?.type === c.type ? old : c;
      const pts = minimal
        ? [
            [540, 418],
            [150, 957],
            [930, 957],
          ]
        : [
            [540, 543],
            [212, 882],
            [868, 882],
          ];
      return (
        <>
          {pts.map(([x, y], j) => {
            const [X, Y] = pts[(j + 1) % 3];
            const k = ramp(frame, 4 + j * 6, 34);
            const t = (frame / 98 + j * 0.3) % 1;
            return (
              <g key={j} opacity={k}>
                <path
                  d={`M540 769L${x} ${y}L${X} ${Y}Z`}
                  fill={j % 2 ? alt : main}
                  opacity={0.04 + 0.095 * Math.sin(Math.PI * t)}
                />
                {bead(lerp(x, X, t), lerp(y, Y, t), alt, 10)}
              </g>
            );
          })}
          {[1, 0.68, 0.35].map((r, i) => (
            <polygon
              key={r}
              transform={`translate(540 769) scale(${ramp(frame, 3 + i * 5, 30)}) translate(-540 -769)`}
              points={pts
                .map(([x, y]) => [540 + (x - 540) * r, 769 + (y - 769) * r].join(','))
                .join(' ')}
              stroke={r === 1 ? alt : dark ? faint : shade(faint, detail, 0.5)}
              fill="none"
              strokeWidth={4}
            />
          ))}
          {pts.map(([x, y], j) => (
            <g key={j}>
              {line(540, 769, x, y, detail, 3, '6 9')}
              <Dot x={x} y={y} r={15 + 4 * Math.sin(frame / 15 + j)} c={main} />
              <T x={x} y={j ? (minimal ? 1022 : 947) : minimal ? 375 : 508} s={43} c={fg} w={650}>
                {c.axes[j]}
              </T>
            </g>
          ))}
          <circle
            cx={540}
            cy={769}
            r={minimal ? 18 : 72}
            fill={dark ? N : W}
            stroke={main}
            strokeWidth={5}
          />
          {!minimal && (
            <T y={783} s={35} w={690} c={main}>
              {c.axes.length} 维
            </T>
          )}
          {c.choices.map(([name, caption], j) => {
            const k = weight(a.focus, c.focus, j, p);
            return (
              <g key={j} transform={move(233 + 307 * j, (minimal ? 1155 : 1055) - 10 * k)}>
                {!minimal &&
                  (dark
                    ? box(-139, -70, 278, 142, 'none', 18, shade(detail, main, k), 3 + 2 * k)
                    : paperCard(
                        -139,
                        -70,
                        278,
                        142,
                        18,
                        shade(W, wash, k),
                        shade(border, main, k),
                        2.5 + 1.5 * k,
                      ))}
                <T
                  x={0}
                  y={minimal ? 20 : -10}
                  w={690}
                  s={minimal ? 57 : 43}
                  c={shade(fg, main, k)}
                >
                  {name}
                </T>
                {!minimal && (
                  <T x={0} y={43} s={size(caption, 33, 255)} c={fg}>
                    {caption}
                  </T>
                )}
              </g>
            );
          })}
        </>
      );
    }
    case 'fork': {
      const a = old?.type === c.type ? old : c;
      return (
        <>
          {minimal ? (
            <T y={462} w={630} s={size(c.source, 84, 840)}>
              {c.source}
            </T>
          ) : (
            <Tag y={580} w={422} c={main} color={contrast} s={size(c.source, 48, 386)}>
              {c.source}
            </Tag>
          )}
          {c.paths.map(([name, value], j) => {
            const x = 312 + 456 * j,
              k = weight(a.focus, c.focus, j, p),
              color = j ? alt : main;
            const path = minimal
              ? `M540 510 C540 680 ${x} 690 ${x} 867`
              : `M540 630 C540 720 ${x} 660 ${x} 807`;
            return (
              <g key={j}>
                <path
                  d={path}
                  stroke={color}
                  strokeWidth={5}
                  fill="none"
                  pathLength={1}
                  strokeDasharray="1"
                  strokeDashoffset={1 - ramp(frame, 2 + j * 6, 25)}
                />
                {n(3).map((i) => {
                  const u = (frame / 72 + i / 3) % 1,
                    v = 1 - u;
                  const xx = 540 + (x - 540) * (3 * u * u - 2 * u * u * u);
                  const yy =
                    (minimal ? 510 : 630) * v ** 3 +
                    3 * (minimal ? 680 : 720) * v * v * u +
                    3 * (minimal ? 690 : 660) * v * u * u +
                    (minimal ? 867 : 807) * u ** 3;
                  return (
                    <g
                      key={i}
                      opacity={Math.sin(u * Math.PI) * (0.3 + 0.7 * k)}
                      transform={move(xx, yy)}
                    >
                      {box(-14, -14, 28, 28, color, 6)}
                      {line(-7, -6, 7, -6, contrast, 3)}
                    </g>
                  );
                })}
                <path
                  d={path}
                  stroke={fg}
                  strokeWidth={9}
                  strokeLinecap="round"
                  pathLength={100}
                  strokeDasharray="5 95"
                  strokeDashoffset={-frame * 1.6}
                  fill="none"
                />
                <g
                  transform={move(
                    x,
                    (minimal ? 992 : 929) - 16 * k + 63 * (1 - ramp(frame, 10 + j * 7, 25)),
                    0.89 + 0.11 * ramp(frame, 10 + j * 7, 25),
                  )}
                  opacity={ramp(frame, 10 + j * 7, 25)}
                >
                  {dark
                    ? box(-198, -120, 396, 240, 'none', 33, color, 3 + 5 * k)
                    : paperCard(-198, -120, 396, 240, 33, W, shade(border, color, k), 3 + 2 * k)}
                  <T x={0} y={-19} s={size(name, 50, 360)} c={fg} w={650}>
                    {name}
                  </T>
                  {label(a.paths[j][1], value, p, 0, 61, color, 355, 47)}
                </g>
              </g>
            );
          })}
        </>
      );
    }
    case 'mapping': {
      const a = old?.type === c.type ? old : c;
      const h = (minimal ? 726 : 475) / c.pairs.length;
      return (
        <>
          {c.titles.map((v, j) => (
            <T
              key={j}
              x={290 + 500 * j}
              y={minimal ? 439 : 553}
              w={650}
              s={size(v, 45, 365)}
              c={j ? alt : main}
            >
              {v}
            </T>
          ))}
          {c.pairs.map((pair, j) => {
            const k = weight(a.focus, c.focus, j, p),
              y = (minimal ? 468 : 595) + (j + 0.5) * h;
            return (
              <g key={j} transform={move(0, y)}>
                {pair.map((v, i) => (
                  <g
                    key={i}
                    transform={move(
                      290 + i * 500 + (1 - ramp(frame, 2 + 8 * j + i * 9, 23)) * (i ? 74 : -74),
                      0,
                    )}
                    opacity={ramp(frame, 2 + 8 * j + i * 9, 23)}
                  >
                    {!dark &&
                      paperCard(
                        -175,
                        -h * 0.39,
                        350,
                        0.78 * h,
                        15,
                        W,
                        shade(border, i ? alt : main, k),
                      )}
                    <g opacity={dark ? 0.05 + k * 0.12 : k * 0.075}>
                      {box(-175, -h * 0.39, 350, 0.78 * h, i ? alt : main, 15)}
                    </g>
                    {label(a.pairs[j]?.[i], v, p, 0, 15, fg, 320, 46)}
                  </g>
                ))}
                <Arrow x={482} X={598} y={0} Y={0} c={shade(detail, main, k)} w={4 + 3 * k} />
                <Dot
                  x={485 + 84 * (0.5 - 0.5 * Math.cos(frame / 17 + j))}
                  y={0}
                  c={main}
                  r={6 + 6 * k}
                />
              </g>
            );
          })}
        </>
      );
    }
    default:
      return null;
  }
}
