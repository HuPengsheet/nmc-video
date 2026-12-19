import { z } from 'zod';
const scalar = z.union([z.number(), z.string()]);
const vector = z.array(scalar);
const path = z.object({
  kind: z.enum(['line', 'face', 'rect', 'dot', 'label']),
  points: vector,
  fill: z.string().optional(),
  stroke: z.string().optional(),
  width: scalar.optional(),
  alpha: scalar.optional(),
  dash: z.boolean().optional(),
  text: z.string().optional(),
  value: scalar.optional(),
  digits: z.number().int().nonnegative().optional(),
  colorTo: z.string().optional(),
  mix: scalar.optional(),
  align: z.enum(['left', 'right', 'center']).optional(),
  group: z.string(),
  screen: z.boolean().optional(),
});
const rig = z.object({
  dock: z.number().int().nonnegative().optional(),
  parent: z.string().optional(),
  pose: vector.length(4),
  alpha: scalar.optional(),
});
const frame = z.number().int().nonnegative();
export const continuitySchema = z
  .object({
    version: z.literal(1),
    worlds: z.array(z.object({ id: z.string(), from: frame, end: frame })).min(1),
    tracks: z.record(z.string(), z.array(z.tuple([frame, z.number()])).min(1)),
    groups: z.record(z.string(), rig),
    camera: vector.length(6),
    objects: z.array(path),
    anchors: z.array(
      z.object({
        at: frame,
        group: z.string(),
        target: z.string(),
        point: z.tuple([z.number(), z.number(), z.number()]),
      }),
    ),
    cover: z.object({
      frame,
      lines: z.array(
        z.object({ text: z.string(), y: z.number(), size: z.number(), color: z.string() }),
      ),
    }),
    headlines: z.array(z.tuple([frame, frame, z.string()])),
  })
  .superRefine((s, ctx) => {
    const fail = (message: string) => ctx.addIssue({ code: 'custom', message });
    const check = (v?: number | string) => {
      if (typeof v === 'string' && !Object.hasOwn(s.tracks, v)) fail('Missing track ' + v);
    };
    for (const [name, t] of Object.entries(s.tracks))
      if (t.some(([f], i) => i > 0 && f <= t[i - 1][0])) fail('Unordered keys ' + name);
    for (const [name, g] of Object.entries(s.groups)) {
      const seen = new Set<string>();
      let id: string | undefined = name;
      while (id) {
        if (seen.has(id) || !Object.hasOwn(s.groups, id)) {
          fail('Invalid hierarchy ' + id);
          break;
        }
        seen.add(id);
        id = s.groups[id].parent;
      }
      if (g.dock !== undefined && (g.parent !== undefined || !s.anchors[g.dock]))
        fail('Invalid attachment ' + name);
      g.pose.forEach(check);
      check(g.alpha);
    }
    s.worlds.forEach(({ from, end }, i) => {
      if (from !== (s.worlds[i - 1]?.end ?? 0) || from >= end) fail('Invalid world interval');
    });
    s.headlines.forEach(([a, b], i) => {
      if (b <= a || a < (s.headlines[i - 1]?.[1] ?? 0)) fail('Overlapping headlines');
    });
    s.camera.forEach(check);
    const zoom = s.camera[3];
    if (typeof zoom === 'number' ? zoom <= 0 : s.tracks[zoom]?.some(([, k]) => k <= 0))
      fail('Camera zoom must be positive');
    for (const o of s.objects) {
      if (!Object.hasOwn(s.groups, o.group)) fail('Unknown group ' + o.group);
      const size = { label: 4, rect: 5, dot: 4, line: 0, face: 0 }[o.kind];
      if (
        size
          ? o.points.length !== size
          : o.points.length % 3 || o.points.length < (o.kind === 'line' ? 6 : 9)
      )
        fail('Invalid vertex count');
      o.points.forEach(check);
      [o.width, o.mix, o.alpha, o.value].forEach(check);
    }
    for (const [i, a] of s.anchors.entries()) {
      // Attachment matrices must be evaluable in declaration order.
      for (const root of [a.group, a.target]) {
        if (!Object.hasOwn(s.groups, root)) {
          fail('Unknown anchor ' + root);
          continue;
        }
        let name: string | undefined = root;
        const visited = new Set<string>();
        while (name && !visited.has(name)) {
          visited.add(name);
          const rig: { parent?: string; dock?: number } = s.groups[name];
          if (!rig) break;
          if (rig.dock !== undefined && rig.dock >= i) fail('Circular anchor ' + root);
          name = rig.parent;
        }
      }
    }
  });
export type StageData = z.infer<typeof continuitySchema>;
