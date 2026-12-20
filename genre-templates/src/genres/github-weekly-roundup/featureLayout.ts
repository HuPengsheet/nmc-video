import type { Crop, ShotOf } from './schema';
type Feature = ShotOf<'project-feature'>;
export const editorialLayouts = ['stage-showcase', 'metric-stack', 'sticker-rail', 'terminal-clash'] as const;
export const isEditorial = (s: Feature) => editorialLayouts.some((l) => s.layout === l);
export const stackHeight = (width: number, crop: Crop) => Math.ceil((width * crop.height) / crop.width);
const rect = (x: number, y: number, width: number, height: number) => ({ x, y, width, height });

// Absolute geometry in composition pixels. Sticker coordinates are relative to the
// spare column (showcase stickers use the whole row). No frame-dependent measures.
export function resolveFeatureLayout(s: Feature) {
  const stage = s.layout === 'stage-showcase',
    terminal = s.layout === 'terminal-clash';
  const headerHeight = 78,
    gap = stage ? 22 : 24,
    top = 165 + headerHeight + gap;
  const width = s.window?.width ?? 0,
    height = s.window?.height ?? 0;
  const remaining = 1680 - width - 32;
  const right = s.mediaSide === 'right';
  const media = rect(stage ? 120 + (1680 - width) / 2 : right ? 1800 - width : 120, top, width, height);
  const rail = rect(
    stage || terminal || right ? 120 : 1800 - remaining,
    top,
    stage || terminal ? 1680 : remaining,
    terminal ? 590 : height,
  );
  const stickers = (s.stickers ?? []).map((a) =>
    rect((a.inside ? media.x + 6 : rail.x) + a.x, (a.inside ? media.y + 6 : top) + a.y, a.width, a.height),
  );
  const terminals = [
    rect(192, top + 16, 696, 220),
    rect(1032, top + 16, 696, 220),
    rect(688, top + 362, 544, 190),
    rect(1296, top + 419, 400, 76),
  ];
  const pair = s.cards?.length === 2 && !s.comparison;
  const note = s.summaryCue ? rect(rail.x, top + 560, remaining, 32) : undefined;
  const cards = pair
    ? [rect(rail.x, top, remaining, 266), rect(rail.x, top + 290, remaining, 266)]
    : [rect(rail.x, top + Math.floor((height - 556) / 2), remaining, 556)];
  const slots = [rect(120, 165, 1280, headerHeight), rect(1424, 165, 376, headerHeight), ...stickers];
  if (terminal) slots.push(rail, ...terminals);
  else slots.push(media);
  if (s.layout === 'metric-stack') slots.push(...cards, ...(note ? [note] : []));
  const targets = terminal ? 4 : (s.cards?.length ?? stickers.length);
  return { headerHeight, gap, media, rail, stickers, terminals, cards, note, slots, targets };
}

export function checkLayout(
  s: Feature,
  previous: ShotOf<'project-feature'> | undefined,
  fail: (reason: string) => void,
) {
  const r = resolveFeatureLayout(s);
  const limit = 165 + (s.contentHeight ?? 710);
  if (
    r.slots.some(
      (b) =>
        ![b.x, b.y, b.width, b.height].every(Number.isInteger) ||
        b.width <= 0 ||
        b.height <= 0 ||
        b.x < 120 ||
        b.y < 165 ||
        b.x + b.width > 1800 ||
        b.y + b.height > limit,
    )
  )
    fail('Slot outside stage');
  if (s.detail || s.callout || s.title.includes('\n') || s.headingGap !== undefined || s.gap !== undefined)
    fail('Editorial layout requires a single fixed heading');
  if (s.layout === 'terminal-clash') {
    if (
      !s.diagram ||
      s.diagram.sources.length !== 2 ||
      !s.pulse ||
      s.pulse.from >= s.pulse.to ||
      s.pulse.to >= s.frames ||
      !s.caption ||
      s.media ||
      s.mediaStages ||
      s.window
    )
      fail('Expected two terminals and one target');
  } else if (!s.window || (!s.media && !s.mediaStages)) fail('Missing window or media');
  if (s.layout === 'metric-stack') {
    if (
      !s.cards ||
      r.rail.width < 380 ||
      r.rail.height < 556 ||
      (s.comparison && s.cards.length !== 2) ||
      (s.summaryCue &&
        (!r.note ||
          r.note.y + r.note.height > r.rail.y + r.rail.height ||
          s.cards?.length !== 2 ||
          s.comparison))
    )
      fail('Invalid metric column');
  } else if (s.cards || s.summaryCue || s.comparison) fail('Unexpected metrics');
  if (s.layout === 'sticker-rail' && !s.stickers?.length) fail('Missing rail');
  for (const [i, b] of r.stickers.entries()) {
    const m = r.media;
    if (s.stickers?.[i].inside) {
      const first = s.mediaStages?.[0]?.media ?? s.media;
      if (
        first?.kind !== 'image' ||
        !first.viewport ||
        b.x < m.x + 6 ||
        b.x + b.width > m.x + m.width - 6 ||
        b.y + b.height > m.y + 6 + first.viewport.y
      )
        fail('Invalid inset sticker');
      continue;
    }
    if (
      b.x < r.rail.x ||
      b.x + b.width > r.rail.x + r.rail.width ||
      b.y + b.height > r.rail.y + r.rail.height ||
      (b.x < m.x + m.width && b.x + b.width > m.x && b.y < m.y + m.height && b.y + b.height > m.y)
    )
      fail('Sticker outside rail or overlapping media');
  }
  if (s.cueStates?.some((c) => c.stageIndex !== undefined)) fail('Use timed media stages');
  if (s.seamlessFromPrev) {
    const a = previous?.media,
      b = s.media;
    if (
      !previous ||
      !isEditorial(previous) ||
      a?.kind !== 'video' ||
      b?.kind !== 'video' ||
      a.clips ||
      b.clips ||
      a.loop ||
      b.loop ||
      a.src !== b.src ||
      a.sourceFps !== b.sourceFps ||
      a.durationInFrames !== b.durationInFrames ||
      (a.fit ?? 'contain') !== (b.fit ?? 'contain') ||
      JSON.stringify(a.crop) !== JSON.stringify(b.crop) ||
      JSON.stringify(resolveFeatureLayout(previous).media) !== JSON.stringify(r.media) ||
      Math.abs(
        (a.startFrom ?? 0) +
          (previous.frames * (a.playbackRate ?? 1) * a.sourceFps) / 30 -
          (b.startFrom ?? 0),
      ) > 1e-6
    )
      fail('Discontinuous video seam');
  }
}
