import type { StageData } from './model';
type Key = [number, number];
type Pose = { x: number; y: number; z: number; k: number; alpha: number };
const unit: Pose = { x: 0, y: 0, z: 0, k: 1, alpha: 1 };
export function curve(keys: Key[]) {
  const slope = (i: number) => (keys[i + 1][1] - keys[i][1]) / (keys[i + 1][0] - keys[i][0]);
  // Shape-preserving cubic with shared tangents across keyframes. A plateau stops motion.
  const tangents = keys.map((_, i) => {
    if (!i || i === keys.length - 1) return 0;
    const a = slope(i - 1),
      b = slope(i);
    return a * b > 0 ? (2 * a * b) / (a + b) : 0;
  });
  return (frame: number) => {
    let lo = 0,
      hi = keys.length - 1;
    if (frame <= keys[lo][0]) return keys[lo][1];
    if (frame >= keys[hi][0]) return keys[hi][1];
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (keys[mid][0] <= frame) lo = mid;
      else hi = mid;
    }
    const span = keys[hi][0] - keys[lo][0],
      t = (frame - keys[lo][0]) / span,
      u = 1 - t;
    return (
      keys[lo][1] * u * u * (1 + 2 * t) +
      keys[hi][1] * t * t * (1 + 2 * u) +
      span * t * u * (u * tangents[lo] - t * tangents[hi])
    );
  };
}
export function compileStage(data: StageData) {
  const curves = new Map(Object.entries(data.tracks).map(([key, keys]) => [key, curve(keys)]));
  // Equal portions of a zoom should cover equal ratios, including on reverse moves.
  const magnification = data.camera[3];
  const logZoom =
    typeof magnification === 'string'
      ? curve(data.tracks[magnification].map(([f, k]) => [f, Math.log(k)]))
      : () => Math.log(magnification);
  const attachments: (StageData['anchors'][number] & { local: number[]; scale: number })[] = [];
  function sample(frame: number) {
    const memo = new Map<string, Pose>(),
      cache = new Map<string, number>();
    function value(v: number | string = 1): number {
      if (typeof v === 'number') return v;
      if (!cache.has(v)) cache.set(v, curves.get(v)!(frame));
      return cache.get(v)!;
    }
    function pose(id?: string): Pose {
      if (!id) return unit;
      if (memo.has(id)) return memo.get(id)!;
      const g = data.groups[id],
        dock = g.dock == null ? undefined : attachments[g.dock];
      let parent = pose(g.parent);
      if (dock) {
        const occupied = frame >= dock.at,
          base = pose(occupied ? dock.target : dock.group);
        const [x, y, z] = occupied ? dock.local : dock.point;
        parent = {
          x: base.x + x * base.k,
          y: base.y + y * base.k,
          z: base.z + z * base.k,
          k: base.k * (occupied ? dock.scale : 1),
          alpha: 1,
        };
      }
      const [x, y, z, k] = g.pose.map(value);
      const p = {
        x: parent.x + parent.k * x,
        y: parent.y + parent.k * y,
        z: parent.z + parent.k * z,
        k: parent.k * k,
        alpha: parent.alpha * value(g.alpha),
      };
      memo.set(id, p);
      return p;
    }
    // Orthographic orbit about a tracked 3D target. Distances are in canvas units.
    const [cx, cy, cz, , yaw, pitch] = data.camera.map(value);
    const zoom = Math.exp(logZoom(frame));
    const rad = Math.PI / 180,
      c = Math.cos(yaw * rad),
      s = Math.sin(yaw * rad),
      u = Math.cos(pitch * rad),
      v = Math.sin(pitch * rad);
    const project = (g: Pose, x: number, y: number, z: number) => {
      const dx = g.x + x * g.k - cx,
        dy = g.y + y * g.k - cy,
        dz = g.z + z * g.k - cz;
      return [540 + zoom * (dx * c - dy * s), 690 + zoom * ((dx * s + dy * c) * u - dz * v)];
    };
    return { pose, project, value, zoom };
  }
  // Bind a source-local point in the receiving parent's coordinates at the hand-off.
  for (const a of data.anchors) {
    const { pose } = sample(a.at),
      source = pose(a.group),
      target = pose(a.target);
    if (target.k <= 0) throw new Error('Singular target transform');
    const local = a.point.map(
      (n, i) =>
        ([source.x, source.y, source.z][i] + n * source.k - [target.x, target.y, target.z][i]) /
        target.k,
    );
    attachments.push({ ...a, local, scale: source.k / target.k });
  }
  return { sample, attachments };
}
