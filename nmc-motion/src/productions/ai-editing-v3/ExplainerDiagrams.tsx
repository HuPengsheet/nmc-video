import type { ReactNode } from 'react';
import { alpha } from '../../lib/color';
import { COLORS, FONT_STACK } from '../../styles/tactile-canvas/theme';
import { cueProgress } from './ShowcaseSurface';

const { canvas, ink, paper, accent } = COLORS;
const dim = alpha(ink, 0.32);
const bold = { fontFamily: FONT_STACK, fontSize: 21, fontWeight: 850 };

function Diagram({ children }: { children: ReactNode }) {
  return <svg width="100%" height="100%" viewBox="0 0 480 292" aria-hidden>{children}</svg>;
}

function RouteNode({ x, y, name, active, width = 88 }: { x: number; y: number; name: string; active?: boolean; width?: number }) {
  return <>
    <rect x={x - width / 2} y={y - 17} width={width} height="45" rx="14" fill={alpha(ink, 0.13)} />
    <rect x={x - width / 2} y={y - 22} width={width} height="45" rx="13" fill={active ? accent : ink} stroke={paper} strokeWidth="4" />
    <text x={x} y={y + 8} textAnchor="middle" fill={paper} style={bold}>{name}</text>
  </>;
}

export function FlowDiagram({ frame, clear }: { frame: number; clear: boolean }) {
  if (!clear) {
    const flash = 0.5 + 0.5 * Math.sin(frame / 4);
    return <Diagram>
      <defs><marker id="broken-route-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
        <path d="M0 0l8 4-8 4 2-4Z" fill={accent} />
      </marker></defs>
      <path d="M105 75C145 38 170 172 234 110S369 15 407 68M430 103C475 212 325 247 314 204S401 143 367 108S243 196 196 202M160 230C139 271 55 247 45 162S121 122 135 156S105 202 91 174" fill="none" stroke={dim} strokeWidth="5" strokeLinecap="round" />
      {["M112 80C167 61 137 175 248 131S358 112 398 206", "M401 86C345 142 219 40 231 145S296 219 150 216", "M132 217C73 197 73 118 117 117S165 181 202 151"].map((d, i) => <path key={d}
        d={d} fill="none" stroke={accent} strokeWidth="4.5" strokeLinecap="round" markerEnd="url(#broken-route-arrow)"
        strokeDasharray={i === 2 ? '4 8' : undefined} strokeDashoffset={-frame} opacity={0.59 + 0.37 * flash} />)}
      <RouteNode x={85} y={77} name="发起" /><RouteNode x={403} y={76} name="审批" />
      <RouteNode x={150} y={211} name="返回" /><RouteNode x={386} y={215} name="补材料" width={111} />
      <circle cx="251" cy="143" r={17 + 5 * flash} fill={alpha(accent, 0.22)} />
      <path d="M252 113l7 17 19 4-15 12 1 20-17-12-18 8 5-19-13-14 20-2Z" fill={accent} stroke={paper} strokeWidth="4.5" />
    </Diagram>;
  }

  const loop = (Math.max(0, frame) % 76) / 76;
  const runner = 62 + 351 * loop;
  const labels = ['输入', '处理', '检查', '输出'];
  return <Diagram>
    <rect x="20" y="64" width="440" height="168" rx="32" fill={paper} stroke={alpha(ink, 0.09)} strokeWidth="3" />
    <path d="M62 143H415" stroke={alpha(ink, 0.2)} strokeWidth="7" strokeLinecap="round" />
    <path d={`M62 143H${runner}`} stroke={accent} strokeWidth="7" strokeLinecap="round" />
    {labels.map((name, i) => {
      const x = 62 + 117 * i;
      const distance = Math.abs(runner - x);
      const flash = Math.max(0, 1 - distance / 49);
      return <g key={name} style={{ scale: 1 + 0.15 * flash, transformOrigin: `${x}px 142px` }}>
        <circle cx={x} cy="143" r={28 + 8 * flash} fill={alpha(accent, 0.19 * flash)} />
        <circle cx={x} cy="143" r="25" fill={flash > 0.32 ? accent : ink} stroke={paper} strokeWidth="5" />
        <path d={i === 0 ? 'M-8 0h16m-7-7 7 7-7 7' : i === 1 ? 'M-8 0l8-9 8 9-8 9Z' : i === 2 ? 'M-9 0l6 6L9-7' : 'M-9-7h18v14H-9z'}
          style={{ translate: `${x}px 143px` }} stroke={paper} strokeWidth="3.6" strokeLinejoin="round" fill="none" />
        <text x={x} y="192" textAnchor="middle" fill={ink} style={bold}>{name}</text>
      </g>;
    })}
    <circle cx={runner} cy="143" r="8" fill={accent} stroke={paper} strokeWidth="2.8" />
  </Diagram>;
}

type GearProps = { x: number; y: number; radius: number; teeth: number; angle: number; bright?: boolean };

function Gear({ x, y, radius, teeth, angle, bright = false }: GearProps) {
  const points = Array.from({ length: teeth * 4 }, (_, i) => {
    const a = i * Math.PI * 2 / (teeth * 4);
    const r = i % 4 === 1 || i % 4 === 2 ? radius : radius * 0.80;
    return `${x + Math.cos(a) * r},${y + Math.sin(a) * r}`;
  }).join(' ');
  return <g style={{ rotate: `${angle}deg`, transformOrigin: `${x}px ${y}px` }}>
    <polygon points={points} fill={bright ? accent : canvas} stroke={paper} strokeWidth="2.2" strokeLinejoin="round" />
    <circle cx={x} cy={y} r={radius * 0.58} fill={bright ? ink : alpha(ink, 0.24)} />
    {[0, 1, 2].map((i) => <circle key={i} cx={x + radius * 0.43 * Math.cos(i * 2 * Math.PI / 3)}
      cy={y + radius * 0.43 * Math.sin(i * 2 * Math.PI / 3)} r={radius * 0.115} fill={bright ? paper : ink} />)}
    <circle cx={x} cy={y} r={radius * 0.21} fill={paper} stroke={ink} strokeWidth="3" />
  </g>;
}

export function MechanismDiagram({ frame, clear }: { frame: number; clear: boolean }) {
  const open = clear ? cueProgress(frame, 0, 16) : 0;
  const loading = Math.sin(frame * 0.22) * 2.1;
  const pipe = 'M26 232H95l18-20h237l21 20h82';
  return <Diagram>
    <path d="M42 113 90 82h324l29 32-55 27H81Z" fill={alpha(ink, 0.18)} />
    <path d="M53 124l49-38h304l25 35-41 126H53Z" fill={ink} stroke={paper} strokeWidth="6" strokeLinejoin="round" />
    <path d="M76 129h333l-25 91H76Z" fill={clear ? alpha(paper, 0.18) : alpha(paper, 0.09)} stroke={alpha(paper, 0.38)} strokeWidth="3" strokeLinejoin="round" />
    <path d="M88 146h294M88 198h294" stroke={alpha(paper, 0.12)} strokeWidth="2" />
    <Gear x={151} y={177} radius={47} teeth={11} angle={clear ? frame * 4.2 : loading} />
    <Gear x={231} y={158} radius={41} teeth={10} angle={clear ? -frame * 4.6 + 10 : -loading + 10} bright />
    {clear && <Gear x={302} y={173} radius={35} teeth={9} angle={frame * 5.08 + 10} />}
    <g style={{ translate: `0 ${-51 * open}px`, rotate: `${-10 * open}deg`, transformOrigin: '57px 116px' }}>
      <path d="M54 120l50-39h297l28 30-42 25H53Z" fill={ink} stroke={paper} strokeWidth="5" strokeLinejoin="round" />
      <path d="M117 93h268M100 106h273" stroke={alpha(paper, 0.29)} strokeWidth="2.5" strokeLinecap="round" />
    </g>
    {clear ? <>
      <path d={pipe} fill="none" stroke={paper} strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" />
      <path d={pipe} fill="none" stroke={alpha(ink, 0.45)} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      {Array.from({ length: 10 }, (_, i) => {
        const x = 30 + ((Math.max(0, frame) * 6 + i * 43) % 420);
        const y = 232 - 20 * cueProgress(x, 95, 113) + 20 * cueProgress(x, 350, 371);
        return <circle key={i} cx={x} cy={y} r="5.5" fill={accent} />;
      })}
      <text x="50" y="268" fill={ink} textAnchor="middle" style={bold}>输入</text>
      <text x="419" y="268" fill={ink} textAnchor="middle" style={bold}>输出</text>
    </> : <>
      <rect x="315" y="145" width="65" height="63" rx="13" fill={accent} stroke={paper} strokeWidth="5" />
      <path d="M327 149v-10a21 21 0 1 1 42 0v10m-21 27v12" fill="none" stroke={paper} strokeWidth="5" strokeLinecap="round" />
      <circle cx="347" cy="172" r="4" fill={paper} />
      <g style={{ rotate: `${-7 + 7 * Math.sin(frame / 8)}deg`, transformOrigin: '402px 61px' }}>
        <rect x="373" y="31" width="62" height="58" rx="18" fill={accent} stroke={paper} strokeWidth="6" />
        <text x="405" y="74" textAnchor="middle" fill={paper} style={{ ...bold, fontSize: 38 }}>?</text>
      </g>
    </>}
  </Diagram>;
}

function Imbalance({ frame }: { frame: number }) {
  const lean = 9 + Math.sin(frame / 7) * 8;
  return <Diagram>
    <ellipse cx="242" cy="252" rx="147" ry="15" fill={alpha(ink, 0.08)} />
    <path d="M228 99h21l43 135H188Z" fill={ink} stroke={paper} strokeWidth="5" strokeLinejoin="round" />
    <rect x="151" y="226" width="179" height="27" rx="12" fill={ink} stroke={paper} strokeWidth="5" />
    <g style={{ rotate: `${lean}deg`, transformOrigin: '239px 116px' }}>
      <path d="M52 116h373" stroke={ink} strokeWidth="12" strokeLinecap="round" />
      {[99, 376].map((x, i) => <g key={x}>
        <path d={`M${x} 118l-58 85m58-85 57 85`} stroke={alpha(ink, 0.62)} strokeWidth="3" fill="none" />
        <path d={`M${x - 65} 194h130l-19 22h-92Z`} fill={i ? accent : ink} stroke={paper} strokeWidth="4" strokeLinejoin="round" />
        {Array.from({ length: i ? 5 : 4 }, (_, index) => <g key={index} style={{ rotate: `${index % 2 ? 3 : -2}deg`, transformOrigin: `${x}px ${181 - 15 * index}px` }}>
          <rect x={x - 53} y={173 - 15 * index} width="107" height="19" rx="4" fill={paper} stroke={dim} strokeWidth="1.5" />
          <text x={x - 45} y={186 - 15 * index} fill={alpha(ink, 0.58)} style={{ ...bold, fontSize: 10 }}>
            {['响应  ·  资源  ·  成本', '流程  ·  成本  ·  依赖'][index % 2]}
          </text>
        </g>)}
      </g>)}
    </g>
    <circle cx="239" cy="116" r="13" fill={accent} stroke={paper} strokeWidth="4" />
  </Diagram>;
}

export function ComparisonDiagram({ frame, clear }: { frame: number; clear: boolean }) {
  if (!clear) return <Imbalance frame={frame} />;
  const fill = cueProgress(frame, 1, 14);
  const metrics = ['速度', '稳定', '覆盖'];
  return <Diagram>
    {[false, true].map((right) => {
      const x = right ? 247 : 14;
      return <g key={x}>
        <rect x={x} y="31" width="219" height="239" rx="24" fill={right ? ink : paper} stroke={right ? paper : dim} strokeWidth="4" />
        <text x={x + 24} y="77" fill={right ? paper : ink} style={{ ...bold, fontSize: 26 }}>方案 {right ? 'B' : 'A'}</text>
        <path d={`M${x + 22} 222h174`} stroke={right ? alpha(paper, 0.4) : dim} strokeWidth="2" strokeLinecap="round" />
        {metrics.map((name, i) => {
          const cx = x + 52 + 57 * i;
          const max = right ? [105, 96, 122][i] : [41, 47, 62][i];
          const breathing = 2 * Math.sin(frame / 9 + i);
          const height = Math.max(0, max * fill + breathing);
          return <g key={name}>
            <rect x={cx - 17} y="96" width="34" height="124" rx="9" fill={right ? alpha(paper, 0.13) : canvas} />
            <rect x={cx - 17} y={220 - height} width="34" height={height} rx="8" fill={right ? accent : dim} />
            <text x={cx} y="249" textAnchor="middle" fill={right ? paper : alpha(ink, 0.71)} style={{ ...bold, fontSize: 17 }}>{name}</text>
          </g>;
        })}
        <circle cx={x + 183} cy="65" r="16" fill={right ? accent : canvas} />
        <path d={right ? 'm420 65 6 6 12-14' : 'm190 58 14 14m0-14-14 14'} fill="none" stroke={right ? paper : dim} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
      </g>;
    })}
  </Diagram>;
}
