import { z } from 'zod';

const label = z
  .string()
  .trim()
  .min(1)
  .max(48)
  .regex(/^[^\n\r]+$/);
export const diagramHeading = {
  title: label.max(14).optional(),
  overline: label.max(24).optional(),
  minimal: z.boolean().optional(),
};
const unit = z.number().min(0).max(1);
const index = z.number().int().nonnegative();
const series = z.array(unit).min(1).max(96);
const pair = z.tuple([label, label]);
const valuePair = z.tuple([label, z.number().nonnegative()]);
const chart = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('sorter'),
    inputs: z.tuple([label, label, label]),
    bins: pair,
    focus: index.max(2),
  }),
  z.object({
    type: z.literal('snap'),
    steps: z.number().int().min(3).max(8),
    position: unit,
    captions: z.tuple([label, label, label]),
    focus: index.max(2),
    reverse: z.boolean(),
  }),
  z.object({
    type: z.literal('graduations'),
    divisions: z.number().int().min(4).max(160),
    extent: label,
    unit: label,
    focus: index.max(2),
  }),
  z.object({
    type: z.literal('assembly'),
    columns: z.number().int().min(2).max(10),
    rows: z.number().int().min(1).max(6),
    item: label,
    total: label,
    focus: index.max(2),
  }),
  z.object({
    type: z.literal('offset'),
    origin: unit,
    point: unit,
    labels: z.tuple([label, label, label]),
    focus: index.max(1),
  }),
  z.object({
    type: z.literal('expander'),
    counts: z.tuple([index.min(1).max(16), index.min(1).max(16)]),
    names: z.tuple([label, label, label]),
    focus: index.max(2),
  }),
  z.object({
    type: z.literal('apportion'),
    units: index.min(2).max(8),
    shares: index.min(2).max(8),
    labels: z.tuple([label, label, label]),
  }),
  z.object({
    type: z.literal('loupe'),
    left: unit,
    right: unit,
    labels: z.tuple([label, label, label]),
    focus: index.max(2),
  }),
  z.object({
    type: z.literal('capacity-fit'),
    limit: z.number().positive(),
    max: z.number().positive(),
    amount: z.number().nonnegative(),
    unit: label,
    name: label,
  }),
  z.object({ type: z.literal('formula-step'), steps: z.array(label).min(2).max(4), focus: index }),
  z.object({
    type: z.literal('bandwidth-pipe'),
    packets: z.number().int().min(1).max(16),
    pool: label,
    core: label,
    bus: label,
    status: label,
    busy: unit,
    comparisons: z
      .array(z.tuple([label, z.number().int().min(1).max(16), label]))
      .length(3)
      .optional(),
  }),
  z.object({
    type: z.literal('mma-matrix'),
    operands: z.array(label).length(4),
    copies: z.union([z.literal(1), z.literal(2), z.literal(4)]),
    focus: index,
  }),
  z.object({
    type: z.literal('layer-cascade'),
    layers: z.array(valuePair).min(3).max(8),
    focus: index,
    accent: index.optional(),
  }),
  z.object({
    type: z.literal('ranking'),
    scores: z.tuple([valuePair, valuePair]),
    min: z.number().nonnegative().optional(),
    max: z.number().positive(),
    step: label,
  }),
  z.object({
    type: z.literal('tradeoff'),
    axes: z.tuple([label, label, label]),
    choices: z.array(pair).length(3),
    focus: index,
  }),
  z.object({ type: z.literal('fork'), source: label, paths: z.tuple([pair, pair]), focus: index }),
  z.object({
    type: z.literal('mapping'),
    pairs: z.array(pair).min(2).max(5),
    titles: pair,
    focus: index,
  }),
  z.object({
    type: z.literal('tracks'),
    rows: z
      .array(z.object({ name: label, value: label, cells: z.number().int().min(1).max(32) }))
      .min(1)
      .max(4),
    focus: index,
  }),
  z.object({
    type: z.literal('axis'),
    ticks: series,
    labels: z.array(z.tuple([unit, label])),
    from: unit,
    to: unit,
    source: label,
    target: label,
    range: z.tuple([unit, unit]).optional(),
  }),
  z.object({
    type: z.literal('transfer'),
    left: label,
    right: label,
    bus: label,
    layers: z.number().int().min(1).max(10),
    lanes: z.number().int().min(1).max(4),
  }),
  z.object({
    type: z.literal('fields'),
    parts: z
      .array(z.tuple([label, z.number().int().min(1).max(16)]))
      .min(1)
      .max(3),
    ticks: series,
    focus: index,
    ends: z.tuple([label, label]),
  }),
  z.object({
    type: z.literal('blocks'),
    columns: z.number().int().min(1).max(16),
    rows: z.number().int().min(1).max(8),
    groups: z.number().int().min(1).max(4),
    legend: label,
    special: index.optional(),
    bits: index.max(8).optional(),
  }),
  z.object({
    type: z.literal('signal'),
    names: z.tuple([label, label]),
    upper: series,
    lower: series,
    threshold: unit,
    marker: index.optional(),
    conserveProduct: z.boolean().optional(),
  }),
  z.object({
    type: z.literal('chain'),
    nodes: z
      .array(z.tuple([label, label]))
      .min(2)
      .max(4),
    focus: index,
  }),
]);
export const diagramBeat = z
  .object({
    cue: index,
    equation: label.optional(),
    note: label.optional(),
    chart,
  })
  .superRefine(({ chart: c }, ctx) => {
    if (
      (c.type === 'capacity-fit' && (c.limit > c.max || c.amount > c.max)) ||
      (c.type === 'formula-step' && c.focus >= c.steps.length) ||
      (c.type === 'ranking' &&
        c.scores.some(([, v]) => v > c.max || v < (c.min ?? 0) || (c.min ?? 0) >= c.max)) ||
      (c.type === 'signal' && c.marker !== undefined && c.marker >= c.upper.length) ||
      (c.type === 'blocks' &&
        (c.columns % c.groups !== 0 ||
          (c.special !== undefined && c.special >= c.rows * c.columns))) ||
      (c.type === 'signal' && c.upper.length !== c.lower.length) ||
      (c.type === 'tracks' && c.focus >= c.rows.length) ||
      (c.type === 'chain' && c.focus >= c.nodes.length)
    )
      ctx.addIssue({ code: 'custom', message: '分组必须整除列数，信号等长，高亮索引必须在图内' });
  });
export type Chart = z.infer<typeof chart>;
