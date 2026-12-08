import type { SharedBridgeItem, SharedRect } from '../../lib/SharedElements';
import { SHADOW_TILE } from '../../lib/tactile';
import { COLORS } from '../../theme';

// Canonical bounds of the frozen native poses at cut - 1 and cut + duration.
// Including the template camera and GraphicScene framing keeps rendering stateless.
type Bounds = readonly [x: number, y: number, width: number, height: number];
const rect = ([x, y, width, height]: Bounds, borderRadius = 0): SharedRect => ({ x, y, width, height, borderRadius });
type Material = readonly [color: string, radius: number, paperRim: number];
const ink: Material = [COLORS.ink, 28, 6];
const paper: Material = [COLORS.paper, 24, 4];
const accent: Material = [COLORS.accent, 16, 4];

function card(fromId: string, toId: string, from: Bounds, to: Bounds, source: Material, target: Material,
  arcY: number, delayFrames = 0): SharedBridgeItem {
  return {
    fromId, toId, from: rect(from, source[1]), to: rect(to, target[1]), arcY, delayFrames,
    contentBlend: 'shell-morph',
    surface: {
      fromBg: source[0], toBg: target[0], fromBorder: `${source[2]}px solid ${COLORS.paper}`,
      toBorder: `${target[2]}px solid ${COLORS.paper}`, shadow: SHADOW_TILE, nativeFaces: true,
    },
  };
}

export const MAGIC_MOVES: Readonly<Partial<Record<number, readonly SharedBridgeItem[]>>> = {
  123: [
    { ...card('overlay-keyword-card', 'workload-input-card', [1391, 371.41, 414, 237.19], [721.3, 307.42, 477.4, 263.93], ink, [COLORS.ink, 34, 8], -242), arcX: 180 },
  ],
  374: [
    card('workload-task-0', 'keycap-0', [820.96, 399.12, 263.41, 173.36], [583.2, 460.99, 245.4, 245.4], [COLORS.ink, 16, 3], [COLORS.ink, 29, 3], -30),
    card('workload-task-1', 'keycap-1', [1103.73, 399.12, 263.41, 173.36], [837.06, 454.35, 245.4, 245.4], [COLORS.ink, 16, 3], [COLORS.ink, 29, 3], -44, 2),
    card('workload-task-2', 'keycap-2', [1386.5, 399.12, 263.41, 173.36], [1090.92, 447.72, 245.4, 245.4], [COLORS.ink, 16, 3], [COLORS.ink, 29, 3], -58, 4),
  ],
  1094: [
    { fromId: 'manual-timeline-bar', toId: 'mapped-timeline-bar',
      from: rect([327.04, 430.92, 1343.2, 180.32]), to: rect([136.4, 344.58, 1411.2, 181.44]),
      arcY: -18, contentBlend: 'wipe' },
    { ...card('manual-cost-badge', 'mapped-status-badge', [710.88, 695.35, 498.22, 99.5], [1364.13, 197.24, 183.47, 46.62], ink, [COLORS.ink, 13, 4], 0, 2),
      route: { leave: { x: 575, y: 375 }, arrive: { x: 880, y: -10 } }, sizeExponent: 5.3 },
  ],
  2949: [
    card('clarity-card-0', 'step-node-0', [328.38, 271.3, 400.2, 359.31], [362.36, 452.66, 158.76, 158.76], paper, [COLORS.ink, 34, 9], -26),
  ],
  3096: [
    card('step-flow-accent', 'comparison-right-card', [1392.4, 458.2, 156.4, 156.4], [960.16, 244.37, 601.3, 540.95], [COLORS.accent, 34, 9], ink, -26),
    { ...card('step-flow-stamp', 'comparison-vs-badge', [1390.2, 640.87, 160.79, 67.98], [890.21, 443.88, 118.09, 87.02], accent, accent, 32, 2), arcX: -205, zIndex: 1 },
  ],
  3223: [
    card('comparison-vs-badge', 'concept-origin-badge', [904.94, 442.66, 114.57, 84.25], [848.24, 339.84, 223.52, 311.9], accent, ink, -32),
  ],
  3671: [
    { ...card('assembly-part-0', 'thesis-pillar-0', [480.68, 240.16, 475.64, 302.68], [311.82, 292.16, 364.52, 129.9], ink, paper, -68), arcX: -75, sizeExponent: 3.5 },
    { ...card('assembly-part-1', 'thesis-pillar-1', [963.68, 240.16, 475.64, 302.68], [325.14, 455.22, 363.29, 125.56], [COLORS.canvas, 24, 6], paper, 60, 2), arcX: -75, sizeExponent: 3.1 },
    { ...card('assembly-part-2', 'thesis-pillar-2', [480.68, 550.2, 958.64, 245.64], [308.02, 615.48, 363.65, 126.8], ink, paper, 1, 4), arcX: -75, sizeExponent: 1.3 },
    { ...card('assembly-whole-hub', 'thesis-hero-card', [800.01, 182.39, 319.97, 95.75], [876.75, 331.62, 727.09, 372.76], accent, ink, -65, 1), arcX: 110, sizeExponent: 0.42, zIndex: 5 },
  ],
};
