import { AbsoluteFill, Easing, useCurrentFrame, useVideoConfig } from 'remotion';
import { alpha } from '../../lib/color';
import { COLORS } from '../../styles/tactile-canvas/theme';
import { AppTile, StickerTag, TactileCard, popSpring, SPRING_SNAP } from '../../styles/tactile-canvas/tactile';
import { ComparisonDiagram, FlowDiagram, MechanismDiagram } from './ExplainerDiagrams';
import { ShowcaseSurface, WaveBars, cueProgress, easeInOut } from './ShowcaseSurface';
import { cueFrame, shots } from './timeline';
import { useWaveforms } from './waveforms';

const { ink, accent, paper, canvas } = COLORS;
const start = shots[12].from;
const imbalance = cueFrame(53) - start;
const listen = cueFrame(54) - start;
const warning = cueFrame(55) - start;
const ai = cueFrame(56) - start + 6;
const pulseAt = ai + 12;
const windows = [
  { before: '复杂流程', after: '动态流程图', launch: 7, settle: pulseAt + 24, x: 126, tilt: -3.0, Diagram: FlowDiagram },
  { before: '底层原理', after: '原理透视', launch: 34, settle: pulseAt + 13, x: 706, tilt: 2.1, Diagram: MechanismDiagram },
  { before: '方案对比', after: '方案对比', launch: imbalance, settle: pulseAt + 26, x: 1286, tilt: -2.1, Diagram: ComparisonDiagram },
];

const fragments = [
  { text: '先审批？', x: 151, y: 151 }, { text: '打回重来', x: 390, y: 124 },
  { text: '哪一步？', x: 560, y: 190 }, { text: '输入什么？', x: 753, y: 129 },
  { text: '齿轮卡住了', x: 939, y: 168 }, { text: '怎么传过去？', x: 1246, y: 131 },
  { text: '看哪个指标？', x: 1503, y: 161 }, { text: '成本', x: 1719, y: 130 },
  { text: '然后呢？', x: 102, y: 695 }, { text: '补上材料', x: 318, y: 676 },
  { text: '先别跳步', x: 533, y: 701 }, { text: '依赖关系', x: 731, y: 683 },
  { text: '黑箱里面呢？', x: 902, y: 699 }, { text: '上下游', x: 1155, y: 681 },
  { text: '另一种方案', x: 1313, y: 704 }, { text: '哪个更好？', x: 1559, y: 683 },
  { text: '覆盖', x: 1677, y: 724 }, { text: '响应', x: 157, y: 769 },
];

function TangledLines({ frame }: { frame: number }) {
  const appear = cueProgress(frame, 13, listen + 13, Easing.out(Easing.cubic));
  const crowd = cueProgress(frame, listen, warning + 9, easeInOut);
  const clear = cueProgress(frame, pulseAt + 2, pulseAt + 27, easeInOut);
  if (clear === 1) return null;
  return <AbsoluteFill style={{ opacity: appear * (1 - clear), translate: `${7 * Math.sin(frame / 8) * crowd}px ${7 * Math.cos(frame / 8) * crowd}px` }}>
    <svg viewBox="0 0 1920 1080" width="1920" height="1080" aria-hidden>
      {[
        'M850 805C702 771 601 769 596 689S667 461 680 351 563 204 465 218 204 278 185 195 253 116 339 216 335 320 316 364',
        'M970 790C821 689 711 774 745 699S1012 641 1038 536 886 456 865 356 1005 265 983 188 847 140 800 222',
        'M1106 806C1212 739 1484 774 1471 652S1202 559 1239 448 1686 221 1685 143 1531 168 1510 259 1618 366 1636 426',
        'M383 699C281 671 267 788 403 771S731 653 912 697 1139 748 1218 694 1353 624 1477 700 1706 759 1795 659',
      ].map((d, i) => <path key={d} d={d} stroke={alpha(i === 3 ? accent : ink, 0.36 + 0.28 * crowd)} strokeWidth={i === 3 ? 5 : 7 - i}
        fill="none" strokeLinecap="round" pathLength="1" strokeDasharray="1" strokeDashoffset={1 - appear} />)}
      {crowd > 0 && <path d="M321 227C410 149 607 189 650 244S614 719 694 715 1278 674 1302 724 1511 669 1577 683 1805 574 1760 470S1705 207 1600 216 1262 206 1250 190 1112 90 1061 188"
        fill="none" stroke={alpha(accent, 0.59)} strokeWidth="4" strokeLinecap="round" pathLength="1" strokeDasharray="1" strokeDashoffset={1 - crowd} />}
    </svg>
  </AbsoluteFill>;
}

function PhraseCloud({ frame }: { frame: number }) {
  const { fps } = useVideoConfig();
  return <AbsoluteFill>
    {fragments.map(({ text, x, y }, index) => {
      const appear = popSpring(frame, 6 + index * 4, fps);
      const wipe = cueProgress(frame, pulseAt + 3 + (index % 4) * 3, pulseAt + 19 + (index % 4) * 2, easeInOut);
      if (appear === 0 || wipe === 1) return null;
      const drift = 8 * Math.sin((frame + index * 12) / 13);
      const travel = cueProgress(frame, 6 + index * 4, 24 + index * 4, Easing.out(Easing.cubic));
      return <div key={text} style={{ position: 'absolute', left: x, top: y, padding: '7px 12px', whiteSpace: 'nowrap',
        border: `3px solid ${paper}`, borderRadius: 13, background: canvas, color: alpha(ink, 0.71),
        boxShadow: `0 5px 14px ${alpha(ink, 0.10)}`, fontSize: 20, fontWeight: 740,
        scale: Math.min(1.08, appear) * (1 - 0.45 * wipe),
        translate: `${(954 - x) * (1 - travel) * 0.25 + (x - 960) * wipe * 0.11}px ${(779 - y) * (1 - travel) * 0.38 + drift - 25 * wipe}px`,
        rotate: `${index % 2 ? 5 : -5}deg`, opacity: Math.min(1, appear) * (1 - wipe) }}>
        {text}
      </div>;
    })}
  </AbsoluteFill>;
}

function AudioSource({ frame }: { frame: number }) {
  const waveforms = useWaveforms();
  const { fps } = useVideoConfig();
  const rise = popSpring(frame + 9, 0, fps, SPRING_SNAP);
  const vanish = cueProgress(frame, pulseAt - 3, pulseAt + 22, easeInOut);
  if (vanish === 1) return null;
  const actual = waveforms?.explainer ?? [];
  const peaks = Array.from({ length: 69 }, (_, i) => actual[Math.max(0, frame + (i - 34) * 2)] ?? 0);
  return <TactileCard variant="ink" style={{ position: 'absolute', left: 460, top: 770, width: 1000, height: 138,
    padding: '22px 25px', border: `8px solid ${paper}`, display: 'flex', alignItems: 'center', gap: 24,
    opacity: 1 - vanish, scale: 0.82 + rise * 0.18 - 0.22 * vanish, translate: `0 ${30 * (1 - rise) + 72 * vanish}px` }}>
    <span style={{ flex: 'none', fontSize: 31, fontWeight: 850 }}>口播声波</span>
    <div style={{ flex: 1, height: 69, background: alpha(paper, 0.11), borderRadius: 12, padding: '4px 13px' }}>
      <WaveBars peaks={peaks} progress={0.5} dark />
    </div>
  </TactileCard>;
}

function MicroWindow({ index, frame }: { index: number; frame: number }) {
  const { fps } = useVideoConfig();
  const item = windows[index];
  const { Diagram } = item;
  const entered = popSpring(frame, item.launch, fps, SPRING_SNAP);
  const clear = frame >= item.settle;
  const tidy = cueProgress(frame, item.settle - 7, item.settle + 17, easeInOut);
  const pressure = cueProgress(frame, listen, warning + 9) * (1 - tidy);
  const hinge = 1 - 0.085 * Math.sin(Math.PI * cueProgress(frame, item.settle - 8, item.settle + 8));
  const snap = popSpring(frame, item.settle, fps, SPRING_SNAP);
  if (entered === 0) return null;
  return <TactileCard style={{ position: 'absolute', left: item.x, top: 267 - 42 * tidy,
    width: 508, height: 410 + 57 * tidy, padding: '25px 23px', border: `8px solid ${paper}`,
    rotate: `${item.tilt * (1 - tidy) + 2.25 * Math.sin((frame + 13 * index) / 8) * pressure}deg`,
    scale: `${0.77 + 0.23 * entered} ${(0.81 + 0.19 * entered) * hinge}`,
    translate: `0 ${(1 - entered) * 52 + 8 * Math.sin((frame + index * 17) / 11) * pressure}px`,
    outline: `${4 * Math.sin(Math.PI * tidy)}px solid ${accent}` }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16, minHeight: 62, padding: '0 7px' }}>
      <strong style={{ fontSize: 41, lineHeight: 1.1 }}>{clear ? item.after : item.before}</strong>
      <span style={{ width: 15, height: 15, borderRadius: 20, background: clear ? accent : alpha(ink, 0.28),
        scale: clear ? 0.85 + 0.15 * snap : 1, boxShadow: clear ? `0 0 0 5px ${alpha(accent, 0.17)}` : undefined }} />
    </div>
    <div style={{ height: 264 + 58 * tidy, marginTop: 12, borderRadius: 22, background: canvas,
      boxShadow: `inset 0 4px 8px ${alpha(ink, 0.10)}`, overflow: 'hidden' }}>
      <Diagram frame={clear ? frame - item.settle : frame} clear={clear} />
    </div>
    {clear && <div style={{ position: 'absolute', left: 36, right: 36, bottom: 28, height: 8, borderRadius: 8,
      background: canvas, overflow: 'hidden', opacity: Math.min(1, snap) }}>
      <div style={{ height: '100%', width: `${96 * Math.min(1, snap)}%`, background: alpha(accent, 0.7), borderRadius: 8 }} />
    </div>}
  </TactileCard>;
}

function Sweep({ frame }: { frame: number }) {
  const sweep = cueProgress(frame, pulseAt, pulseAt + 24, Easing.out(Easing.cubic));
  if (sweep <= 0 || sweep >= 1) return null;
  return <svg viewBox="0 0 1920 1080" width="1920" height="1080" style={{ position: 'absolute', inset: 0, overflow: 'hidden' }} aria-hidden>
    {[0, 29].map((delta) => <circle key={delta} cx="960" cy="492" r={70 + 1010 * sweep + delta} fill="none" stroke={accent}
      strokeWidth={delta ? 3 : 11} opacity={(1 - sweep) * (delta ? 0.44 : 0.92)} />)}
  </svg>;
}

export function ExplainerTransformScene() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const signal = popSpring(frame, ai, fps, SPRING_SNAP);
  const lift = cueProgress(frame, pulseAt + 8, pulseAt + 32, easeInOut);
  const overload = popSpring(frame, warning - 2, fps);
  const warningOut = cueProgress(frame, ai, ai + 11);
  const camera = 1 + 0.019 * cueProgress(frame, listen, ai + 4) - 0.019 * cueProgress(frame, pulseAt + 5, pulseAt + 29, easeInOut);
  const finalTag = popSpring(frame, pulseAt + 29, fps, SPRING_SNAP);
  return <ShowcaseSurface>
    <AbsoluteFill style={{ scale: camera, clipPath: 'inset(0 0 130px)' }}>
      <TangledLines frame={frame} />
      <PhraseCloud frame={frame} />
      <AudioSource frame={frame} />
      {windows.map(({ before }, index) => <MicroWindow key={before} frame={frame} index={index} />)}
      {overload > 0 && warningOut < 1 && <StickerTag fontSize={36} rotateDeg={-3} scaleValue={overload * (1 - 0.15 * warningOut)}
        opacity={1 - warningOut} style={{ position: 'absolute', top: 146, left: 960, translate: '-50% 0' }}>只听声音 · 容易绕晕</StickerTag>}
      <Sweep frame={frame} />
      {signal > 0 && <AppTile variant="ink" size={153} rotateDeg={-10 + 8 * signal + 2 * lift} scaleValue={(0.84 + 0.16 * signal - 0.5 * lift) * signal}
        style={{ position: 'absolute', left: 884 - 314 * lift, top: 411 - 333 * lift, fontSize: 62, fontWeight: 920 }}>
        <span style={{ padding: '1px 12px', borderRadius: 12, background: accent }}>AI</span>
      </AppTile>}
      {finalTag > 0 && <StickerTag variant="ink" fontSize={41} rotateDeg={-1.4} scaleValue={finalTag}
        style={{ position: 'absolute', top: 111, left: 960, translate: '-44% 0', padding: '12px 25px' }}>
        <span style={{ color: paper }}>AI 讲解动画</span><span style={{ marginLeft: 18, padding: '5px 12px', borderRadius: 10, background: accent }}>一眼看懂</span>
      </StickerTag>}
    </AbsoluteFill>
  </ShowcaseSurface>;
}
