import { useCurrentFrame } from 'remotion';
import { alpha, COLORS, FONT_STACK, VIDEO } from '../theme';

export function StudioCamera({ docked, monitor = 0 }: { docked: number; monitor?: number }) {
  const frame = useCurrentFrame();
  const breath = Math.sin(frame / 22);
  const seconds = Math.floor(frame / VIDEO.fps);
  const timecode = [Math.floor(seconds / 60), seconds % 60, frame % VIDEO.fps]
    .map((n) => String(n).padStart(2, '0')).join(':');
  const chrome = Math.max(0, 1 - docked / 0.35 - monitor);
  return <div style={{
    position: 'absolute', inset: 0, color: COLORS.paper, fontFamily: FONT_STACK,
    background: `radial-gradient(ellipse at 47% 40%, ${alpha(COLORS.paper, 0.08)}, ${COLORS.ink} 74%)`,
  }}>
    <svg viewBox="0 0 480 500" style={{
      position: 'absolute', left: '50%', bottom: `${14 - docked * 18}%`, height: `${68 + 18 * docked}%`,
      translate: '-50% 0', scale: 1 + 0.004 * breath, transformOrigin: '50% 100%',
    }}>
      <defs>
        <linearGradient id="camera-jacket" x2="0.85" y2="1">
          <stop stopColor={COLORS.paper} stopOpacity={0.36} />
          <stop offset="1" stopColor={COLORS.ink} />
        </linearGradient>
        <linearGradient id="camera-profile" x2="1" y2="0.65">
          <stop stopColor={COLORS.canvas} stopOpacity={0.77} />
          <stop offset="1" stopColor={COLORS.paper} stopOpacity={0.24} />
        </linearGradient>
      </defs>
      <path fill="url(#camera-profile)" d="M201 237 Q207 265 186 280 Q239 330 288 276 Q271 262 278 238 Q239 270 201 237Z" />
      <path fill="url(#camera-profile)" d="M155 139 C147 67 179 27 240 27 C302 27 329 76 320 142 Q339 131 328 165 Q326 178 315 176 C302 224 271 253 241 254 C205 253 177 226 164 177 Q151 179 147 155 Q141 133 155 139Z" />
      <path fill={COLORS.ink} stroke={alpha(COLORS.paper, 0.22)} strokeWidth="2" d="M154 145 C136 71 158 22 208 18 Q247 -1 284 21 C325 30 339 76 320 145 L310 126 Q305 88 285 76 Q247 106 197 91 Q169 106 164 146Z" />
      <path fill="url(#camera-jacket)" stroke={alpha(COLORS.paper, 0.17)} strokeWidth="2" d="M187 275 Q239 326 285 275 L357 301 Q416 321 436 394 L459 482 Q240 513 21 482 L43 393 Q57 327 116 303Z" />
      <path fill={alpha(COLORS.ink, 0.52)} d="M186 275 Q239 324 286 275 L275 295 Q239 326 199 298Z" />
    </svg>
    {chrome > 0 && <div style={{ position: 'absolute', inset: '16% 35% 14%', opacity: chrome }}>
      {[0, 1, 2, 3].map((corner) => <i key={corner} style={{
        position: 'absolute', [corner % 2 ? 'right' : 'left']: 0, [corner < 2 ? 'top' : 'bottom']: 0,
        width: 24, height: 24, borderColor: alpha(COLORS.paper, 0.36), borderStyle: 'solid',
        borderWidth: [corner < 2 ? 2 : 0, corner % 2 ? 2 : 0, corner >= 2 ? 2 : 0, corner % 2 ? 0 : 2].map(n => n + 'px').join(' '),
      }} />)}
      <span style={{ position: 'absolute', right: 14, top: 9, fontSize: 15, fontWeight: 650, fontVariantNumeric: 'tabular-nums' }}>
        <b style={{ color: COLORS.accent }}>●</b> REC {timecode}
      </span>
      <span style={{ position: 'absolute', bottom: 12, left: '50%', translate: '-50% 0', borderRadius: 22,
        padding: '6px 17px', background: COLORS.ink, border: `1px solid ${alpha(COLORS.paper, 0.25)}`, fontSize: 17, whiteSpace: 'nowrap' }}>
        真人出镜位 · CAM A
      </span>
    </div>}
  </div>;
}

