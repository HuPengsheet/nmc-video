import { useCurrentFrame } from 'remotion';
import { Stage } from '../../lib/Stage';
import { sampleCamera, travelRoll } from '../../lib/camera';
import { popSpring, SPRING_GENTLE } from '../../lib/tactile';
import { COLORS, alpha } from '../../theme';
import { thesisLayout } from './layout';
import { buildTimeline } from './timeline';
import { CoreThesisProps } from './schema';
import { Pillar } from './components/Pillar';
import { Monolith } from './components/Monolith';

export const CoreThesis = (props: CoreThesisProps) => {
  const frame = useCurrentFrame();
  const { cues, shots, last, reveal, travels } = buildTimeline(props);
  const { stations, size } = thesisLayout(props);
  return (
    <Stage
      grid={34}
      gridAlpha={0.13}
      camera={sampleCamera(frame, shots)}
      roll={travelRoll(frame, travels, 0.7)}
    >
      {stations.map(({ x, y }, i) => {
        const start = x + 340;
        const endY = y * 0.4;
        const path = `M ${start} ${y} H -220 C -181 ${y} -173 ${endY} -137 ${endY} H -69`;
        const draw = Math.min(
          1,
          popSpring(frame, cues[i].leave, 30, SPRING_GENTLE),
        );
        const pulse = Math.min(
          1,
          popSpring(frame, last - 2 + i * 2, 30, SPRING_GENTLE),
        );
        return (
          <svg
            key={i}
            viewBox="-300 -300 250 600"
            width="250"
            height="600"
            style={{
              position: 'absolute',
              left: -300,
              top: -300,
              overflow: 'visible',
            }}
          >
            <path
              d={path}
              pathLength="1"
              fill="none"
              stroke={alpha(COLORS.ink, 0.45)}
              strokeWidth="3"
              strokeDasharray="1"
              strokeDashoffset={1 - draw}
            />
            <path
              d={path}
              pathLength="1"
              fill="none"
              stroke={COLORS.accent}
              strokeWidth="4"
              strokeDasharray=".18 2"
              strokeDashoffset={0.18 - 1.18 * pulse}
              opacity={pulse > 0 && pulse < 1 ? 1 : 0}
            />
            <circle
              cx={start}
              cy={y}
              r={5 * draw}
              fill={COLORS.paper}
              stroke={COLORS.ink}
              strokeWidth="2"
            />
            <circle cx="-69" cy={endY} r={5 * draw} fill={COLORS.accent} />
          </svg>
        );
      })}
      {props.pillars.map(({ title }, i) => (
        <Pillar
          key={i}
          title={title}
          index={i}
          {...stations[i]}
          age={frame - cues[i].arrive}
        />
      ))}
      <Monolith text={props.thesis} size={size} age={frame - reveal} />
    </Stage>
  );
};
