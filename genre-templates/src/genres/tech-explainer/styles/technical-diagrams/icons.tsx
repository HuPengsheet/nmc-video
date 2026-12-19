import { line, move, V } from './primitives';
export function Dot({ x, y, c = V, r = 9 }: any) {
  return <circle cx={x} cy={y} r={r} fill={c} />;
}
export function Arrow({ x, y, X, Y, c = V, w = 7 }: any) {
  const a = Math.atan2(Y - y, X - x);
  return (
    <g transform={'translate(' + x + ' ' + y + ') rotate(' + (a * 180) / Math.PI + ')'}>
      {line(0, 0, Math.hypot(X - x, Y - y) - 6, 0, c, w)}
      <path
        transform={move(Math.hypot(X - x, Y - y), 0)}
        fill={c}
        d="M1 0 L-25 -14 L-21 0 L-25 14 Z"
      />
    </g>
  );
}
