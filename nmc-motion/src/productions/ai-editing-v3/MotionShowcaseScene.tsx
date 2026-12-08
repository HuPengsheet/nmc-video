import { AbsoluteFill, Easing, Sequence, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { alpha } from '../../lib/color';
import { COLORS, FONT_STACK, MONO_FONT_STACK } from '../../styles/tactile-canvas/theme';
import { StickerTag, TactileCard, popSpring, SPRING_SNAP } from '../../styles/tactile-canvas/tactile';
import { CheckMark, WaveBars, cueProgress, easeInOut } from './ShowcaseSurface';
import { cueFrame, shots } from './timeline';
import { useWaveforms } from './waveforms';

const { ink, accent, paper, canvas } = COLORS;
const start = shots[9].from;
const dataStart = cueFrame(41);
const listStart = cueFrame(44);
const rush = Easing.bezier(0.19, 0.9, 0.3, 1);
const typeStyle = { fontFamily: FONT_STACK, fontWeight: 900, letterSpacing: '-0.05em' } as const;

function HighlightAct() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const waveforms = useWaveforms();
  const hit = cueFrame(39) - start + 12;
  const impact = Math.max(0, frame - hit);
  const intro = cueProgress(frame, 0, 24, rush);
  const second = cueProgress(frame, 11, 36, rush);
  const recede = cueProgress(frame, hit - 5, hit + 20, easeInOut);
  const ring = cueProgress(frame, hit, hit + 32, Easing.out(Easing.quad));
  const subline = 1 - cueProgress(frame, hit - 5, hit + 5, easeInOut);
  const camera = popSpring(frame, hit + 2, fps, SPRING_SNAP) - popSpring(frame, hit + 18, fps, SPRING_SNAP);
  const slam = popSpring(frame, hit, fps, SPRING_SNAP);
  const sweep = cueProgress(frame, hit + 9, hit + 35, easeInOut);
  const source = waveforms?.motion ?? [];
  const wavePeaks = source.filter((_, i) => i % 3 === 0).map((peak, i) => peak * (0.62 + 0.38 * Math.exp(-(((i * 3 - frame) / 35) ** 2))));

  return <AbsoluteFill style={{ scale: 1 + 0.038 * camera, transformOrigin: 'center 48%' }}>
    <div style={{ position: 'absolute', inset: '175px 132px auto', textAlign: 'center', ...typeStyle,
      color: canvas, translate: `0 ${-91 * recede}px`, opacity: 1 - 0.77 * recede }}>
      <div style={{ fontSize: 132, lineHeight: 1.14, opacity: 0.78 + 0.22 * intro,
        translate: `0 ${32 * (1 - intro)}px` }}>拍完半小时素材</div>
      <div style={{ fontSize: 119, lineHeight: 1.37, opacity: (0.23 + 0.56 * second) * subline,
        translate: `0 ${44 * (1 - second)}px` }}>后期交给 AI</div>
    </div>

    <div style={{ position: 'absolute', left: 307, right: 307, top: 791, height: 62, opacity: 0.59 + 0.22 * camera }}>
      <WaveBars peaks={wavePeaks} dark />
      <div style={{ position: 'absolute', left: `${cueProgress(frame, 0, dataStart - start - 1) * 100}%`, top: 2,
        width: 4, height: 57, borderRadius: 8, background: accent }} />
    </div>

    {frame >= hit && <>
      <svg viewBox="0 0 1920 1080" width="1920" height="1080" style={{ position: 'absolute', inset: 0 }} aria-hidden>
        {[0, 1].map((index) => <ellipse key={index} cx="960" cy="478" rx={475 + 458 * ring + index * 56}
          ry={144 + 230 * ring + index * 30} fill="none" stroke={index ? paper : accent}
          strokeWidth={index ? 3 : 8} opacity={(1 - ring) ** 1.6 * (index ? 0.4 : 0.9)} />)}
      </svg>
      <TactileCard style={{ position: 'absolute', left: 281, top: 288, width: 1358, height: 358,
        overflow: 'hidden', border: `12px solid ${paper}`, borderRadius: 61, background: accent, color: paper,
        display: 'grid', placeItems: 'center', scale: 0.62 + 0.38 * slam, rotate: `${-12 + 8.3 * slam}deg`,
        translate: `0 ${-131 * (1 - slam)}px`, opacity: Math.min(1, slam * 2.9),
        boxShadow: `0 12px 0 ${alpha(canvas, 0.85)}, 0 24px 0 ${alpha(ink, 0.57)}, 0 42px 90px ${alpha(ink, 0.63)}` }}>
        <div style={{ position: 'absolute', top: -80, bottom: -80, left: `${-30 + 156 * sweep}%`, width: '25%', rotate: '17deg',
          background: `linear-gradient(90deg, ${alpha(paper, 0)}, ${alpha(paper, 0.35)}, ${alpha(paper, 0)})`,
          opacity: Math.sin(Math.PI * sweep) }} />
        <strong style={{ position: 'relative', ...typeStyle, fontSize: 159, lineHeight: 1, whiteSpace: 'nowrap',
          display: 'flex', alignItems: 'baseline', gap: 35, textShadow: `0 8px 0 ${alpha(ink, 0.18)}` }}>
          <span>省下</span><b style={{ fontFamily: MONO_FONT_STACK, fontSize: 230, lineHeight: 0.95 }}>3</b><span>小时</span>
        </strong>
      </TactileCard>
      <StickerTag variant="paper" rotateDeg={8 - 5 * slam} fontSize={39} scaleValue={popSpring(frame, hit + 10, fps)}
        style={{ position: 'absolute', left: 1321, top: 265, padding: '11px 20px', color: ink }}>
        <span style={{ background: accent, width: 9, height: 28, borderRadius: 5, marginRight: 12 }} />核心重点
      </StickerTag>
      <div style={{ position: 'absolute', left: 581, right: 581, top: 711, height: 2, background: alpha(paper, 0.22),
        scale: `${cueProgress(impact, 12, 29)} 1`, opacity: recede }} />
    </>}
  </AbsoluteFill>;
}

function MetricAct() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const key = cueFrame(42) - dataStart;
  const peak = key + 53;
  const hits = [8, 30, key + 3, key + 24, peak];
  const amount = interpolate(frame, [0, ...hits], [0, 10, 28, 47, 70, 85], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: rush,
  });
  const bounce = hits.reduce((sum, hit) => sum + Math.sin(Math.PI * cueProgress(frame, hit - 3, hit + 10)), 0);
  const stamp = popSpring(frame, peak, fps, SPRING_SNAP);
  const spark = cueProgress(frame, peak, peak + 18, rush);
  const fill = amount / 100;
  const barWidth = 1382;
  const railX = (1920 - barWidth) / 2;
  const barY = 577;
  const cursor = railX + 10 + (barWidth - 20) * fill;
  const flare = 0.5 + 0.5 * Math.sin((frame - peak) / 6);

  return <AbsoluteFill>
    <div style={{ position: 'absolute', top: 139, insetInline: 180, textAlign: 'center', fontSize: 43, fontWeight: 760,
      color: canvas, letterSpacing: '0.12em' }}>后期省时比例</div>
    <div style={{ position: 'absolute', top: 208, insetInline: 120, display: 'flex', alignItems: 'baseline', justifyContent: 'center',
      fontFamily: MONO_FONT_STACK, fontSize: 278, fontWeight: 900, color: paper, lineHeight: 1.05,
      letterSpacing: '-0.095em', fontVariantNumeric: 'tabular-nums', scale: 1 + 0.059 * bounce,
      textShadow: `0 16px 0 ${alpha(canvas, 0.15)}, 0 26px 45px ${alpha(ink, 0.52)}` }}>
      {Math.round(amount)}<span style={{ fontSize: 142, marginLeft: 25, letterSpacing: '-0.06em', color: accent }}>%</span>
    </div>
    <div style={{ position: 'absolute', left: railX, top: barY, width: barWidth, height: 104, borderRadius: 44,
      padding: 9, background: alpha(paper, 0.11), border: `5px solid ${alpha(canvas, 0.69)}`,
      boxShadow: `0 12px 0 ${alpha(paper, 0.16)}, 0 26px 42px ${alpha(ink, 0.74)}, inset 0 6px 8px ${alpha(ink, 0.59)}` }}>
      <div style={{ width: `${amount}%`, height: '100%', borderRadius: 31,
        background: `linear-gradient(180deg, ${alpha(paper, 0.34)}, ${alpha(paper, 0)} 45%), ${accent}`,
        boxShadow: `inset 0 -9px 0 ${alpha(ink, 0.22)}, 0 0 ${fill * 28}px ${alpha(accent, 0.45)}` }} />
    </div>
    <div style={{ position: 'absolute', left: railX + 7, top: 706, width: barWidth - 14, height: 80 }}>
      {Array.from({ length: 41 }, (_, i) => {
        const major = i % 10 === 0;
        const isPeak = i === 34;
        const active = i / 40 <= fill;
        return <div key={i} style={{ position: 'absolute', left: `${i * 2.5}%`, top: 0, width: major ? 4 : 2,
          height: major || isPeak ? 24 : 11, borderRadius: 3, background: active ? (isPeak || major ? accent : alpha(canvas, 0.68)) : alpha(canvas, 0.28),
          boxShadow: isPeak && stamp > 0 ? `0 0 ${9 + 16 * flare}px ${alpha(accent, 0.93)}` : undefined }}>
          {major && <span style={{ position: 'absolute', left: '50%', top: 35, translate: '-50% 0', color: COLORS.canvas,
            fontFamily: MONO_FONT_STACK, fontSize: 27, fontWeight: 780 }}>{i * 2.5}%</span>}
        </div>;
      })}
    </div>
    {frame >= peak && <>
      <svg viewBox="0 0 1920 1080" width="1920" height="1080" style={{ position: 'absolute', inset: 0 }} aria-hidden>
        {[-2.75, -2, -1.25, -0.45, 0.35].map((angle) => <path key={angle} d={`M${cursor + Math.cos(angle) * (30 + 102 * spark)} ${barY + 24 + Math.sin(angle) * (30 + 102 * spark)}l${Math.cos(angle) * (26 - 11 * spark)} ${Math.sin(angle) * (26 - 11 * spark)}`}
          stroke={paper} strokeWidth="5" strokeLinecap="round" opacity={1 - spark} />)}
        <circle cx={cursor} cy={barY + 45} r={17 + 58 * spark} fill="none" stroke={accent} strokeWidth="6" opacity={(1 - spark) * 0.89} />
      </svg>
      <StickerTag fontSize={53} rotateDeg={7 - 3 * stamp} scaleValue={stamp * (1 + 0.028 * flare)}
        style={{ position: 'absolute', left: cursor - 128, top: 458, padding: '13px 20px', borderWidth: 8, translate: `0 ${15 * (1 - stamp)}px` }}>提效 6×</StickerTag>
    </>}
  </AbsoluteFill>;
}

const chapters = ['自动粗剪', '口播动效', '讲解动画'];
const checklist = ['自动删停顿', '字卡与数据动效', '自动加章标清单'];
const cards = [{ x: 199, y: 335, w: 1284 }, { x: 304, y: 506, w: 1304 }, { x: 413, y: 677, w: 1305 }];
const chapterTones = ['M7 9h8v26H7zM24 9h6v26h-6z', 'M7 33h29M12 28v-9m10 9V13m10 15V7', 'M9 9h28v6H9zM9 22h28m-28 10h28'];

function ChapterAct() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const headerSnap = popSpring(frame + 3, 0, fps, SPRING_SNAP);
  const showSecond = cueProgress(frame, 23, 42, easeInOut);
  const showThird = cueProgress(frame, cueFrame(45) - listStart, cueFrame(45) - listStart + 21, easeInOut);
  const selection = showSecond + showThird;
  const checks = [43, 84, cueFrame(46) - listStart];
  const focus = cueProgress(frame, checks[1] - 8, checks[1] + 3, easeInOut) + cueProgress(frame, checks[2] - 8, checks[2] + 3, easeInOut);
  const armed = cueProgress(frame, 26, 44, rush);
  const follow = (values: number[]) => interpolate(focus, [0, 1, 2], values);
  const done = cueProgress(frame, checks[2] + 3, checks[2] + 17, easeInOut);
  const headingTravel = selection * 118;

  return <AbsoluteFill>
    <TactileCard style={{ position: 'absolute', top: 118, left: 141, width: 1638, height: 158, display: 'flex', alignItems: 'center',
      padding: '0 24px', border: `8px solid ${paper}`, background: ink, color: paper, borderRadius: 34,
      translate: `${-118 * (1 - headerSnap)}px 0`, opacity: Math.min(1, 0.28 + headerSnap) }}>
      <div style={{ width: 124, height: 103, overflow: 'hidden', flex: 'none', background: accent, borderRadius: 22,
        display: 'grid', placeItems: 'center', fontFamily: MONO_FONT_STACK, fontSize: 68, fontWeight: 900 }}>
        <div style={{ height: 118, translate: `0 -${headingTravel}px`, textAlign: 'center' }}>
          {chapters.map((name, i) => <div key={name} style={{ height: 118, lineHeight: '118px' }}>0{i + 1}</div>)}
        </div>
      </div>
      <div style={{ position: 'relative', height: 118, width: 970, marginLeft: 30, overflow: 'hidden' }}>
        <div style={{ translate: `0 -${headingTravel}px` }}>
          {chapters.map((name) => <div key={name} style={{ ...typeStyle, height: 118, lineHeight: '118px', fontSize: 81 }}>{name}</div>)}
        </div>
      </div>
    </TactileCard>

    {checklist.map((label, i) => {
      const entrance = popSpring(frame, 15 + 20 * i, fps, SPRING_SNAP);
      const check = popSpring(frame, checks[i], fps, SPRING_SNAP);
      const { x, y, w } = cards[i];
      const checked = frame >= checks[i];
      return <TactileCard key={label} style={{ position: 'absolute', left: x, top: y, width: w, height: 134,
        padding: '0 30px', boxShadow: `0 7px 0 ${alpha(canvas, 0.72)}, 0 24px 44px ${alpha(ink, 0.58)}`,
        border: `6px solid ${paper}`, display: 'flex', alignItems: 'center', gap: 26,
        translate: `${-76 * (1 - entrance)}px ${33 * (1 - entrance)}px`, rotate: `${[-2, 1.7, -1.7][i] * (1 - done)}deg`,
        scale: 0.88 + 0.12 * entrance, opacity: Math.min(1, entrance * 1.16) }}>
        <span style={{ fontSize: 39, fontWeight: 830, fontFamily: MONO_FONT_STACK, color: alpha(ink, 0.68) }}>0{i + 1}</span>
        <div style={{ width: 68, height: 68, borderRadius: 19, background: ink, display: 'grid', placeItems: 'center', color: paper }}>
          <svg viewBox="0 0 44 44" width="43" height="43" fill={i === 0 ? paper : 'none'} stroke={i === 0 ? 'none' : paper} strokeWidth="4.5" strokeLinecap="round" aria-hidden>
            <path d={chapterTones[i]} />
          </svg>
        </div>
        <strong style={{ ...typeStyle, fontSize: 56, whiteSpace: 'nowrap', color: ink }}>{label}</strong>
        <div style={{ display: 'grid', placeItems: 'center', marginLeft: 'auto', width: 65, height: 65,
          borderRadius: 20, background: checked ? accent : canvas, color: paper, scale: 1 + 0.16 * (check - Number(checked)) }}>
          <span style={{ width: 44, height: 44, scale: Math.min(1.1, check) }}><CheckMark /></span>
        </div>
      </TactileCard>;
    })}

    <div style={{ position: 'absolute', left: follow(cards.map((card) => card.x)) - 10,
      top: follow(cards.map((card) => card.y)) - 10, width: follow(cards.map((card) => card.w)) + 20, height: 154,
      border: `5px solid ${accent}`, borderRadius: 38, opacity: armed * (0.91 - 0.17 * done + 0.12 * Math.sin(frame / 6) * done),
      boxShadow: `0 0 24px ${alpha(accent, 0.26)}` }} />
    <div style={{ position: 'absolute', left: 841, top: 863, width: 238, height: 19, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
      <div style={{ position: 'absolute', left: 15, right: 15, height: 3, borderRadius: 5, background: alpha(canvas, 0.27) }} />
      {chapters.map((name, i) => {
        const active = Math.max(0, 1 - Math.abs(selection - i));
        return <span key={name} style={{ position: 'relative', width: 18, height: 18, borderRadius: 18, border: `3px solid ${ink}`,
          background: active > 0.48 ? accent : alpha(canvas, 0.51), scale: 1 + 0.4 * active }} />;
      })}
    </div>
  </AbsoluteFill>;
}

export function MotionShowcaseScene() {
  return <AbsoluteFill style={{ background: ink, fontFamily: FONT_STACK,
    backgroundImage: `radial-gradient(${alpha(canvas, 0.17)} 1.2px, transparent 1.2px), radial-gradient(ellipse at 50% 45%, ${alpha(paper, 0.075)}, ${alpha(paper, 0)} 61%)`,
    backgroundSize: '53px 53px, 100% 100%' }}>
    <Sequence name="省下 3 小时" durationInFrames={dataStart - start}><HighlightAct /></Sequence>
    <Sequence name="后期省时比例" from={dataStart - start} durationInFrames={listStart - dataStart}><MetricAct /></Sequence>
    <Sequence name="自动粗剪、口播动效与讲解动画" from={listStart - start}><ChapterAct /></Sequence>
  </AbsoluteFill>;
}
