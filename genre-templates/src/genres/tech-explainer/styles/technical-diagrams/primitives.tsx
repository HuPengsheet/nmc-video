import { ink, ms, sans, G, V, N, W, paper, border, slate, teal } from './tokens';
export * from './tokens';
export const clamp = (v: number) => Math.max(0, Math.min(v, 1));
export const ease = (v: number) => {
  const a = clamp(v);
  return a * a * (3 - 2 * a);
};
export const ramp = (t: number, a: number, d = 0.54) => ease((t - a) / d);
export const n = (a: number) => Array.from({ length: a }, (_, i) => i);
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export function T({
  x = 540,
  y,
  s = 40,
  c = ink,
  w = 500,
  a = 'middle',
  mono = false,
  children,
  ...p
}: any) {
  return (
    <text
      x={x}
      y={y}
      textAnchor={a}
      fontWeight={w}
      fontFamily={mono ? ms : sans}
      fontSize={s}
      fill={c}
      {...p}
    >
      {children}
    </text>
  );
}
export function box(
  x: number,
  y: number,
  w: number,
  h: number,
  fill = 'white',
  r = 18,
  stroke = 'none',
  sw = 2,
) {
  return (
    <rect x={x} y={y} width={w} height={h} fill={fill} rx={r} stroke={stroke} strokeWidth={sw} />
  );
}
export function line(x: number, y: number, X: number, Y: number, c = '#cfd3dd', w = 2, dash = '') {
  return (
    <line
      x1={x}
      y1={y}
      x2={X}
      y2={Y}
      stroke={c}
      strokeWidth={w}
      strokeDasharray={dash}
      strokeLinecap="round"
    />
  );
}
export const move = (x: number, y: number, z = 1) =>
  'translate(' + x + ' ' + y + ') scale(' + z + ')';
export const cap = (v: number) => Math.max(0, Math.min(v, 1));
export function Back({ dark = false }: { dark?: boolean }) {
  return (
    <>
      <defs>
        <pattern id="dots" width={36} height={36} patternUnits="userSpaceOnUse">
          <circle r={1.55} cx={3} cy={3} fill={dark ? '#454260' : '#dbdbe0'} />
        </pattern>
        {[
          [N, '#29204d'],
          ['#4830ca', '#9580ff'],
          ['#fc983a', '#ffe679'],
          ['#2f364d', '#9ca7c4'],
          ['#40c7b2', '#a4fff0'],
          ['#11141f', '#484d6a'],
          [teal, '#47beae'],
          [border, W],
        ].map(([a, b], i) => (
          <linearGradient id={'p' + i} key={a} x1="0" y1="0.8" x2="1" y2="0.1">
            <stop stopColor={a} />
            <stop offset={1} stopColor={b} />
          </linearGradient>
        ))}
        <radialGradient id="bg">
          <stop stopColor="#2b2358" />
          <stop offset="1" stopColor={N} />
        </radialGradient>
        <radialGradient id="shadow">
          <stop stopColor="#141032" stopOpacity=".32" />
          <stop offset="1" stopColor="#141032" stopOpacity="0" />
        </radialGradient>
      </defs>
      {box(0, 0, 1080, 1440, dark ? 'url(#bg)' : paper, 0)}
      <g opacity={dark ? 0.58 : 0.65}>{box(0, 0, 1080, 1440, 'url(#dots)', 0)}</g>
    </>
  );
}
// Layered strokes keep paper shadows soft without an SVG filter on every tile.
export function paperCard(
  x: number,
  y: number,
  w: number,
  h: number,
  r = 18,
  fill = W,
  stroke = border,
  sw = 2.5,
) {
  return (
    <g>
      <g opacity={0.045}>{box(x - 3, y + 6, w + 6, h + 6, slate, r + 3)}</g>
      <g opacity={0.075}>{box(x, y + 5, w, h, slate, r)}</g>
      {box(x, y, w, h, fill, r, stroke, sw)}
    </g>
  );
}
export function Header({
  top,
  title,
  dark = false,
}: {
  top: string;
  title: string;
  dark?: boolean;
}) {
  return (
    <>
      <T y={140} s={37} w={600} c={dark ? G : V}>
        {top}
      </T>
      <T y={254} s={Math.min(85, 920 / title.length)} w={700} c={dark ? W : ink}>
        {title}
      </T>
    </>
  );
}
export function Tag({ x = 540, y, w = 210, s = 37, c = V, color = W, children }: any) {
  return (
    <g transform={move(x, y)}>
      {box(-w / 2, -s * 0.97, w, s * 1.94, c, 12)}
      <T x={0} y={s * 0.36} s={s} w={650} c={color}>
        {children}
      </T>
    </g>
  );
}
export function Shadow({ x = 540, y, w, h }: any) {
  return <ellipse cx={x} cy={y} rx={w} ry={h} fill="url(#shadow)" />;
}
export function Plate({ x = 0, y = 0, w = 400, h = 20, p = 1, d = 0.46, children }: any) {
  let l = w / 2,
    b = l * d;
  return (
    <g transform={move(x, y)}>
      <path
        d={`M${-l},0v${h}l${l},${b} ${l},${-b}v${-h}Z`}
        fill={['', '#34239a', '#d37419', '#34394f', '#017f77', '#202333', '#06594f', '#a5a1bd'][p]}
      />
      <path
        d={`M${-l},0v${h}l${l},${b}v${-h}Z`}
        fill={['', '#593ce0', '#f6a222', '#535d7b', '#27b6a2', '#363953', teal, '#c8c4dd'][p]}
      />
      <g transform={`matrix(0.5 ${d / 2} -0.5 ${d / 2} 0 0)`}>
        {box(
          -l,
          -l,
          w,
          w,
          'url(#p' + p + ')',
          6,
          ['', '#c2b2ff', '#fff1a8', '#bac6e9', '#c1fff0', '#888ba5', '#8bd6c5', '#bdb8d1'][p],
          3,
        )}
        {children}
      </g>
    </g>
  );
}
export function Die({ w = 400, h = 18, p = 1, glint = 0, y = 0 }: any) {
  return (
    <Plate w={w} y={y} p={p} h={h}>
      {n(8).map((i) => (
        <g key={i}>
          {line(-w * 0.46, (i - 3.5) * w * 0.117, w * 0.46, (i - 3.5) * w * 0.117, '#15123844', 3)}
          {line((i - 3.5) * w * 0.117, -w * 0.46, (i - 3.5) * w * 0.117, w * 0.46, '#15123844', 3)}
        </g>
      ))}
      {n(4).map((i) => (
        <g key={i} opacity={0.4 + Math.cos(glint * 3 + i * 2) * 0.2}>
          {box(
            ((i % 2) - 0.5) * w * 0.46 - w * 0.2,
            (Math.floor(i / 2) - 0.5) * w * 0.46 - w * 0.2,
            w * 0.4,
            w * 0.4,
            '#ffffff22',
            6,
            '#ffffffbc',
            3,
          )}
        </g>
      ))}
    </Plate>
  );
}
