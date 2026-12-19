import type { Chart } from '../diagram-schema';
import {
  T,
  box,
  line,
  n,
  move,
  ramp,
  lerp,
  clamp,
  N,
  ink,
  W,
  Plate,
  Die,
  Arrow,
} from '../styles/technical-diagrams';
import { size, shade, type Motion } from './motion';

// A moving sample has a hard centre, a specular highlight and a short-lived contact ring.
export function bead(x: number, y: number, c: string, r = 22, impact = 0) {
  return (
    <g transform={move(x, y)}>
      {impact > 0 && (
        <circle
          r={r * (1 + impact * 1.65)}
          fill="none"
          stroke={c}
          strokeWidth={4}
          opacity={1 - impact}
        />
      )}
      <circle r={r + 3} fill={ink} />
      <circle r={r} fill={c} />
      <ellipse
        cx={-r * 0.24}
        cy={-r * 0.35}
        rx={r * 0.36}
        ry={r * 0.19}
        fill={W}
        opacity=".74"
        transform="rotate(-22)"
      />
    </g>
  );
}
const lift = (v: number) => Math.sin(Math.PI * clamp(v));
const caption = (x: number, y: number, v: string, c: string, w = 380, s = 48) => (
  <T x={x} y={y} s={size(v, s, w)} w={660} c={c}>
    {v}
  </T>
);
const brace = (a: number, b: number, y: number, c: string) => (
  <path
    d={`M${a} ${y - 16}v16 H${b}v-16 M${(a + b) / 2} ${y}v19`}
    stroke={c}
    strokeWidth={4}
    fill="none"
    strokeLinecap="round"
  />
);
export function illustration(c: Chart, m: Motion) {
  const { frame: f, old, p, dark, fg, main, faint, detail } = m;
  const alt = m.minimal && c.type !== 'loupe' ? '#3c4147' : m.alt;
  const stage =
    'focus' in c ? lerp(old?.type === c.type && 'focus' in old ? old.focus : 0, c.focus, p) : 0;
  const arrive = ramp(f, 3, 33);
  switch (c.type) {
    case 'sorter': {
      // Three labelled marbles, two channels that converge at one pocket.
      return (
        <>
          {c.bins.map((v, i) => {
            const x = 278 + 524 * i;
            return (
              <g key={i} transform={move(x, 965)}>
                <path
                  d="M-176 -80 L-141 40 Q-136 59 -112 59 H112 Q136 59 141 40 L176 -80"
                  fill={faint}
                  fillOpacity=".4"
                  stroke={i ? main : alt}
                  strokeWidth={6}
                />
                {caption(0, 135, v, i ? main : alt, 295, 62)}
              </g>
            );
          })}
          {c.inputs.map((v, j) => {
            const x = 225 + 315 * j,
              X = [236, 320, 802][j];
            const t = ramp(f, 41 + 29 * j, 62),
              color = j === 2 ? main : alt;
            const point = (u: number) => [
              lerp(x, X, ramp(u, 0, 1)),
              614 + 381 * u * u - 15 * lift((u - 0.8) * 5),
            ];
            const [xx, yy] = point(t);
            return (
              <g key={j}>
                {caption(x, 554, v, fg, 272, 52)}
                <polyline
                  points={n(33)
                    .map((i) => point(i / 32).join(','))
                    .join(' ')}
                  stroke={color}
                  strokeDasharray="7 12"
                  opacity=".54"
                  strokeWidth={4}
                  fill="none"
                />
                {n(3).map((i) => {
                  const u = (f / 100 + i / 3 + j * 0.13) % 1;
                  const [a, b] = point(u);
                  return <circle key={i} cx={a} cy={b} r={6} fill={color} opacity={lift(u)} />;
                })}
                {bead(xx, yy, color, 29, ramp(f, 103 + 29 * j, 24))}
              </g>
            );
          })}
          <g opacity={ramp(f, 147, 20)}>{brace(185, 380, 854, alt)}</g>
        </>
      );
    }
    case 'snap': {
      const start = 167,
        end = 913,
        w = (end - start) / c.steps;
      const x = start + c.position * (end - start),
        X = start + Math.round(c.position * c.steps) * w;
      const fall = c.reverse ? ramp(f, 10, 47) : ramp(stage, 0, 1);
      const snap = c.reverse ? ramp(f, 43, 20) : ramp(stage, 1, 1);
      const back = c.reverse ? ramp(stage, 0, 1) : 0;
      const xx = lerp(x, X, snap),
        yy = lerp(626, 868, fall) - 45 * lift(snap) - 242 * back;
      return (
        <>
          {line(start, 628, end, 628, alt, 6)}
          {n(c.steps * 8 + 1).map((i) => (
            <g key={i}>
              {line(start + (w * i) / 8, 628, start + (w * i) / 8, 628 - (i % 8 ? 13 : 35), alt, 3)}
            </g>
          ))}
          {n(c.steps + 1).map((i) => {
            const a = start + w * i;
            const d = ramp(f, 4 + i * 3, 25);
            const hi = i === Math.round(c.position * c.steps) ? snap : 0;
            return (
              <g key={i} transform={move(a, 923 + (1 - d) * 105)} opacity={d}>
                {line(0, -250, 0, -60, dark ? faint : shade(faint, detail, 0.45), 3, '5 10')}
                <path
                  d={`M${-w * 0.47} -30 Q0 17 ${w * 0.47} -30 v58 h${-w * 0.94}Z`}
                  fill={shade(faint, main, hi)}
                  stroke={hi > 0.5 ? main : detail}
                  strokeWidth={3}
                />
                <T x={0} y={89} c={hi > 0.5 ? main : detail} s={41} mono>
                  {i}
                </T>
              </g>
            );
          })}
          {caption(540, 531, c.captions[0], alt, 820)}
          {caption(540, 1102, c.captions[1], main, 840)}
          {line(x, 633, x, yy, alt, 4, '8 9')}
          <g opacity={back}>
            {line(X, 642, X, 877, main, 5, '8 10')}
            {bead(x, 628, alt, 12)}
          </g>
          {bead(xx, yy, shade(alt, main, snap), 28, snap)}
          {caption(xx > 540 ? 295 : 785, 784, c.captions[2], fg, 302, 44)}
        </>
      );
    }
    case 'graduations': {
      const split = ramp(stage, 0, 1),
        zoom = 0.52 * split + 0.48 * ramp(stage, 1, 1);
      const x = 122,
        w = 836,
        dx = w / c.divisions,
        mid = Math.floor(c.divisions / 2);
      const a = x + mid * dx;
      return (
        <>
          {caption(540, 546, c.extent, fg, 840, 52)}
          {brace(x, x + w, 600, detail)}
          {box(x, 644, Math.max(1, w * arrive), 109, alt, 9)}
          {n(c.divisions).map((i) => {
            const h = ramp(split * 1.46, i / c.divisions, 0.46);
            return (
              <g key={i} opacity={h}>
                {line(
                  x + i * dx,
                  752,
                  x + i * dx,
                  752 - h * (i % 10 === 0 ? 107 : 65),
                  dark ? N : W,
                  Math.min(dx * 0.4, 3),
                )}
              </g>
            );
          })}
          <g opacity={split}>
            {box(a, 644, dx, 109, main, 1)}
            <path
              d={`M${a} 753 L${540 - 370 * zoom} 902 H${540 + 370 * zoom} L${a + dx} 753Z`}
              fill={main}
              opacity=".12"
            />
            {line(a, 753, 540 - 370 * zoom, 902, main, 3, '7 8')}
            {line(a + dx, 753, 540 + 370 * zoom, 902, main, 3, '7 8')}
            <g opacity={zoom}>
              {n(5).map((i) => (
                <g key={i}>
                  {box(
                    540 + (i - 2.5) * 148 * zoom + 3,
                    904,
                    Math.max(1, 148 * zoom - 6),
                    93,
                    i === 2 ? main : faint,
                    7,
                  )}
                </g>
              ))}
              <g opacity={ramp(zoom, 0.55, 0.45)}>
                {brace(466, 614, 1020, main)}
                {caption(540, 1107, c.unit, main, 840, 53)}
              </g>
            </g>
          </g>
        </>
      );
    }
    case 'assembly': {
      const count = c.rows * c.columns;
      const pitch = Math.min(96, 780 / c.columns, 358 / c.rows);
      const packed = ramp(stage, 0, 1),
        t = ramp(stage, 1, 1);
      return (
        <>
          {caption(540, 541, c.item, alt, 830, 50)}
          {n(count).map((i) => {
            const row = Math.floor(i / c.columns),
              col = i % c.columns;
            const u = ramp(f, 5 + (row + col) * 2.7, 31);
            const q = ramp(packed * 1.65, i / count, 0.65),
              dx = 790 / count;
            const x = lerp(540 + (col - (c.columns - 1) / 2) * pitch, 145 + (i + 0.5) * dx, q);
            const y = lerp(754 + (row - (c.rows - 1) / 2) * pitch, 826, q);
            const w = lerp(pitch * 0.84, dx - 3, q),
              h = lerp(pitch * 0.81, 158, q);
            return (
              <g key={i} transform={move(x + 60 * (1 - u), y - 100 * (1 - u) - 90 * lift(q), u)}>
                {box(-w / 2, -h / 2 + 8, w, h, faint, 5)}
                {box(-w / 2, -h / 2, w, h, shade(alt, main, q), 5)}
                {line(-w * 0.33, -h * 0.35, w * 0.33, -h * 0.35, W, 3)}
              </g>
            );
          })}
          <g opacity={packed}>
            {brace(145, 935, 946, main)}
            <g transform={move(0, 20 * (1 - t))} opacity={dark ? 0.55 + 0.45 * t : 0.92 + 0.08 * t}>
              {caption(540, 1068, c.total, main, 860, 78)}
            </g>
          </g>
        </>
      );
    }
    case 'offset': {
      const k = ramp(f, 8, 44),
        q = ramp(stage, 0, 1);
      const x = 135 + 810 * c.origin,
        end = 135 + 810 * c.point;
      const a = lerp(x, 135, k),
        b = lerp(end, 135 + (end - x), k) + q * (945 - (135 + end - x)) * 0.45;
      return (
        <>
          {[0, 1].map((j) => {
            const y = 655 + 295 * j,
              l = j ? a : x,
              r = j ? b : end,
              col = j ? main : alt;
            return (
              <g key={j}>
                {line(135, y, 945, y, dark ? faint : shade(faint, detail, 0.55), 6)}
                {n(7).map((i) => (
                  <g key={i}>
                    {line(lerp(l, r, i / 6), y - 36, lerp(l, r, i / 6), y + 36, col, 5)}
                  </g>
                ))}
                {line(l, y, r, y, col, 10)}
                {bead(l, y, col, 19)}
                {bead(r, y, col, 24)}
                {caption(540, j ? 1072 : 556, c.labels[j], col, 850, 51)}
              </g>
            );
          })}
          {line(x, 695, a, 913, detail, 3, '8 9')}
          {line(end, 695, b, 913, detail, 3, '8 9')}
          {caption(526, 815, c.labels[2], fg, 340, 43)}
        </>
      );
    }
    case 'expander': {
      const u = ramp(stage, 0, 1),
        q = ramp(stage, 1, 1);
      const layers = lerp(c.counts[0], c.counts[1], u);
      return (
        <>
          <g transform={move(258, 923)}>
            {n(Math.ceil(layers)).map((i) => {
              const t = clamp(layers - i);
              return (
                <g key={i} opacity={t} transform={move(0, -i * 17 - 54 * (1 - t))}>
                  <Plate w={288} h={15} p={i < c.counts[0] ? (dark ? 4 : 6) : dark ? 2 : 1} />
                </g>
              );
            })}
          </g>
          {caption(258, 533, c.names[0], alt, 350)}
          {caption(258, 1100, c.names[1], main, 351)}
          <g transform={move(815, 827)}>
            <Plate y={54} w={332} h={32} p={dark ? 5 : 7} />
            <Die y={-20 - 32 * q} w={317} h={32} p={dark ? 2 : 1} glint={f / 16} />
          </g>
          {caption(815, 1100, c.names[2], fg, 365)}
          {n(3).map((i) => (
            <g key={i} opacity={dark ? 0.25 + 0.75 * q : 0.62 + 0.38 * q}>
              <Arrow x={431} X={609} y={710 + i * 58} Y={710 + i * 58} c={detail} w={4} />
              <g opacity={q} transform={move(444 + 135 * ((f / 31 + i * 0.2) % 1), 710 + i * 58)}>
                {box(-17, -16, 34, 32, main, 6)}
              </g>
            </g>
          ))}
        </>
      );
    }
    case 'apportion': {
      const w = 750 / c.units;
      const split = ramp(f, 16, 47);
      return (
        <>
          {caption(540, 550, c.labels[0], alt, 780, 52)}
          {n(c.units).map((i) => (
            <g key={i} transform={move(540 + (i - (c.units - 1) / 2) * w, 807)}>
              {box(-w * 0.46, -81, w * 0.92, 162, alt, 13)}
              {line(-w * 0.35, -60, w * 0.35, -60, W, 5)}
            </g>
          ))}
          {n(c.shares).map((i) => {
            const k = ramp(split * 1.6, i / c.shares, 0.6);
            const leave = ramp(f, 56, 26);
            const want = Math.floor((c.shares - 1) / 2);
            const x = 540 + (i - (c.shares - 1) / 2) * w;
            return (
              <g
                key={i}
                opacity={i === want ? 1 : 1 - leave}
                transform={move(lerp(x, i === want ? 540 : x, leave), lerp(648, 933, k))}
              >
                {box(-w * 0.46, -18, w * 0.92, 36, main, 7)}
              </g>
            );
          })}
          <g opacity={split}>
            {caption(540, 1034, c.labels[1], fg, 840, 42)}
            {!m.minimal && caption(540, 1120, c.labels[2], main, 840, 61)}
          </g>
        </>
      );
    }
    case 'loupe': {
      const a = 132 + 816 * c.left,
        b = 132 + 816 * c.right;
      const z = ramp(stage, 0, 1),
        reveal = ramp(stage, 1, 1);
      const cx = lerp(309, (a + b) / 2, arrive);
      return (
        <>
          {line(132, 732, 948, 732, detail, 5)}
          {n(31).map((i) => (
            <g key={i}>{line(132 + 27.2 * i, 713, 132 + 27.2 * i, 749, detail, 3)}</g>
          ))}
          {bead(a, 732, main, 14)}
          {bead(b, 732, alt, 14)}
          <g transform={move(cx, 732, 0.61 + 0.39 * z)}>
            {line(117, 117, 292, 292, fg, 48)}
            {line(127, 127, 284, 284, faint, 32)}
            <circle r={184} fill={dark ? N : W} stroke={fg} strokeWidth={10} />
            <circle r={170} fill={faint} fillOpacity=".38" stroke={alt} strokeWidth={3} />
            {n(11).map((i) => (
              <g key={i}>{line(-140 + i * 28, -16, -140 + i * 28, 20, detail, 4)}</g>
            ))}
            {line(-140, 0, 140, 0, detail, 4)}
            {line(-56 * z, 0, 56 * z, 0, main, 10)}
            {bead(-56 * z, 0, main, 15)}
            {bead(56 * z, 0, alt, 15)}
            {brace(-56, 56, 62, main)}
          </g>
          {caption(260, 565, c.labels[0], main, 282, 48)}
          {caption(820, 565, c.labels[1], alt, 282, 48)}
          <g opacity={reveal} transform={move(0, 32 * (1 - reveal))}>
            {caption(460, 1092, c.labels[2], main, 614, 62)}
          </g>
        </>
      );
    }
    default:
      return null;
  }
}
