import { useCurrentFrame } from 'remotion';
import { COLORS, alpha } from '../../../theme';
import { SHADOW_CARD, TactileCard } from '../../../lib/tactile';
import { stations } from '../layout';

const { ink, paper, accent, canvas } = COLORS;
const micro = {
  fontSize: 13,
  fontWeight: 750,
  letterSpacing: '0.13em',
} as const;

// The same print appears on the canvas, on the proof and in the edit sequence.
const Print = ({ light = false }: { light?: boolean }) => (
  <svg
    viewBox="0 0 300 160"
    preserveAspectRatio="xMidYMid slice"
    width="100%"
    height="100%"
  >
    <rect width="300" height="160" fill={light ? canvas : accent} />
    <g fill="none" stroke={light ? ink : paper} strokeWidth="12">
      {[0, 1, 2, 3, 4].map((i) => (
        <path
          key={i}
          d={`M${-54 + i * 25} 183 Q${12 + i * 25} 115 ${47 + i * 25} 72 T${177 + i * 25} -28`}
        />
      ))}
    </g>
    <circle cx="256" cy="110" r="30" fill={light ? accent : ink} />
  </svg>
);

const SearchPanel = () => (
  <div style={{ padding: 22, color: paper }}>
    <div style={{ ...micro, opacity: 0.65 }}>LIBRARY</div>
    <div style={{ fontSize: 27, fontWeight: 740, margin: '7px 0 18px' }}>
      项目素材
    </div>
    <div
      style={{
        padding: '10px 15px',
        borderRadius: 22,
        display: 'flex',
        gap: 10,
        alignItems: 'center',
        background: alpha(paper, 0.14),
      }}
    >
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke={paper}
        strokeWidth="2"
      >
        <circle cx="10" cy="10" r="6" />
        <path d="m15 15 6 6" />
      </svg>
      <span>搜索素材</span>
      <span style={{ marginLeft: 'auto', opacity: 0.6 }}>⌘ K</span>
    </div>
    {['全部文件', '设计画板', '最近使用'].map((name, i) => (
      <div
        key={name}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          marginTop: 12,
          padding: '8px 12px',
          borderRadius: 9,
          background: alpha(paper, i === 0 ? 0.13 : 0),
          fontSize: 17,
        }}
      >
        <svg
          width="20"
          height="16"
          viewBox="0 0 24 18"
          fill={i === 0 ? accent : alpha(paper, 0.56)}
        >
          <path d="M1 2h9l2 3h11v11H1z" />
        </svg>
        {name}
        <span style={{ marginLeft: 'auto', opacity: 0.5 }}>
          {[24, 8, 3][i]}
        </span>
      </div>
    ))}
  </div>
);

const CanvasPanel = () => {
  const frame = useCurrentFrame();
  return (
    <div style={{ height: '100%', background: canvas, padding: '20px 26px' }}>
      <div style={{ ...micro }}>ARTBOARD &nbsp; / &nbsp; 01</div>
      <div
        style={{
          position: 'absolute',
          left: 30,
          bottom: 27,
          fontSize: 22,
          fontWeight: 720,
        }}
      >
        形态研究
        <br />
        <span style={{ ...micro, opacity: 0.54 }}>FORM STUDIES</span>
      </div>
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: 187 + i * 56,
            top: 55 + i * 14 + Math.sin(frame / 36 + i) * 4,
            width: 310,
            height: 184,
            padding: 8,
            background: paper,
            borderRadius: 12,
            boxShadow: SHADOW_CARD,
            rotate: `${[-12, -3, 7][i]}deg`,
          }}
        >
          <div style={{ borderRadius: 6, overflow: 'hidden', height: '100%' }}>
            <Print light={i !== 2} />
          </div>
        </div>
      ))}
      <div
        style={{
          position: 'absolute',
          bottom: 22,
          right: 23,
          borderRadius: 22,
          background: paper,
          padding: '6px 16px',
          fontWeight: 650,
        }}
      >
        − &nbsp; 100% &nbsp; +
      </div>
    </div>
  );
};

const PreviewPanel = () => (
  <div
    style={{
      padding: 16,
      height: '100%',
      boxSizing: 'border-box',
      background: canvas,
    }}
  >
    <div
      style={{
        position: 'relative',
        height: 155,
        overflow: 'hidden',
        borderRadius: 12,
      }}
    >
      <Print light />
      <div
        style={{
          position: 'absolute',
          left: '42%',
          top: '34%',
          borderRadius: 40,
          padding: '12px 16px',
          background: ink,
          color: paper,
        }}
      >
        ▶
      </div>
    </div>
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginTop: 13,
      }}
    >
      <b>母版预览</b>
      <span style={micro}>16 : 9</span>
    </div>
  </div>
);

const TimelinePanel = () => {
  const frame = useCurrentFrame();
  return (
    <div style={{ padding: '20px 24px', color: paper }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <span style={micro}>SEQUENCE &nbsp; / &nbsp; 01</span>
        <b
          style={{ background: accent, padding: '8px 21px', borderRadius: 12 }}
        >
          发布 ↗
        </b>
      </div>
      <div
        style={{
          display: 'flex',
          gap: 6,
          height: 72,
          marginTop: 20,
          borderRadius: 9,
          overflow: 'hidden',
        }}
      >
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <Print key={i} light={i % 3 === 0} />
        ))}
      </div>
      <svg
        viewBox="0 0 750 32"
        width="100%"
        height="32"
        style={{ background: alpha(paper, 0.1), marginTop: 6, borderRadius: 7 }}
      >
        {Array.from({ length: 117 }, (_, i) => {
          const h = 3 + 18 * Math.abs(Math.sin(i * 2) * Math.cos(i * 0.09));
          return (
            <rect
              key={i}
              x={i * 6.5}
              y={(32 - h) / 2}
              width="3"
              height={h}
              rx="1.5"
              fill={alpha(paper, 0.57)}
            />
          );
        })}
      </svg>
      <div
        style={{
          position: 'absolute',
          left: 75 + ((frame * 1.08) % 620),
          top: 67,
          height: 122,
          width: 3,
          background: accent,
        }}
      />
    </div>
  );
};

export const Chassis = ({ productName }: { productName: string }) => (
  <TactileCard
    style={{
      width: 1160,
      height: 700,
      position: 'relative',
      overflow: 'hidden',
    }}
  >
    <div
      style={{
        height: 56,
        display: 'flex',
        gap: 9,
        alignItems: 'center',
        padding: '0 23px',
        background: alpha(ink, 0.045),
      }}
    >
      {[0.26, 0.18, 0.1].map((a) => (
        <i
          key={a}
          style={{
            width: 12,
            height: 12,
            borderRadius: 8,
            background: alpha(ink, a),
          }}
        />
      ))}
      <b
        style={{
          background: paper,
          borderRadius: 9,
          padding: '3px 13px',
          marginLeft: 14,
        }}
      >
        {productName}
      </b>
      <span style={{ marginLeft: 'auto', ...micro, color: alpha(ink, 0.55) }}>
        STUDIO &nbsp; / &nbsp; WORKSPACE
      </span>
    </div>
    {(Object.keys(stations) as (keyof typeof stations)[]).map((zone) => {
      const { x, y, w, h } = stations[zone];
      return (
        <div
          key={zone}
          style={{
            position: 'absolute',
            left: x,
            top: y,
            width: w,
            height: h,
            borderRadius: 17,
            overflow: 'hidden',
            background: ink,
          }}
        >
          {
            {
              topLeft: <SearchPanel />,
              topRight: <CanvasPanel />,
              bottomLeft: <PreviewPanel />,
              bottomRight: <TimelinePanel />,
            }[zone]
          }
        </div>
      );
    })}
  </TactileCard>
);
