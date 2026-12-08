import type { ReactNode } from 'react';
import { alpha } from './color';
import { VIDEO } from './video';
import { FACE_EXCLUSION, SUBTITLE_EXCLUSION } from './safeZones';
import { useStyle } from '../styles/context';

export interface OverlayStageProps {
  children: ReactNode;
  previewBackdrop?: boolean;
  showSafeGuides?: boolean;
}

export const OverlayStage = ({ children, previewBackdrop = false, showSafeGuides = false }: OverlayStageProps) => {
  const { palette } = useStyle();
  return (
    <div style={{
      position: 'absolute', inset: 0, width: VIDEO.width, height: VIDEO.height,
      overflow: 'hidden', backgroundColor: previewBackdrop ? palette.foreground : 'transparent',
    }}>
      {previewBackdrop && (
        <svg aria-hidden style={{ position: 'absolute', inset: 0 }} width={VIDEO.width} height={VIDEO.height}>
          <svg {...FACE_EXCLUSION} viewBox="0 0 680 740" fill={alpha(palette.background, 0.16)}>
            <ellipse cx={340} cy={244} rx={136} ry={173} />
            <path d="M270 430 Q340 466 410 430 L424 472 Q610 499 637 695 Q640 720 611 720 H69 Q40 720 43 695 Q70 499 256 472 Z" />
          </svg>
          <svg {...SUBTITLE_EXCLUSION}>
            <rect x={500} y={44} width={920} height={74} rx={22} fill={alpha(palette.surface, 0.07)} />
            <rect x={600} y={76} width={720} height={10} rx={5} fill={alpha(palette.surface, 0.20)} />
          </svg>
        </svg>
      )}
      {children}
      {showSafeGuides && (
        <svg aria-hidden width={VIDEO.width} height={VIDEO.height} style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
          {[FACE_EXCLUSION, SUBTITLE_EXCLUSION].map((rect) => (
            <rect key={rect.y} {...rect} fill="none" stroke={alpha(palette.accent, 0.52)} strokeWidth={2} strokeDasharray="9 7" />
          ))}
        </svg>
      )}
    </div>
  );
};
