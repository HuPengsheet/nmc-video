import { useLayoutEffect, useMemo, useRef } from 'react';
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from 'remotion';
import { Caption } from '../components/Caption';
import type { Props } from '../schema';
import { ms, paper, sans } from '../styles/technical-diagrams';
import type { StageData } from './model';
import { compileStage } from './sample';
const carbon = '#1e222a';
function tint(a: string, b: string, t: number) {
  const rgb = [1, 3, 5].map((i) =>
    Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t),
  );
  return 'rgb(' + rgb.join(',') + ')';
}
export function ContinuousStage({
  data,
  shots,
  voice,
  cover = false,
}: {
  data: StageData;
  shots: Props['shots'];
  voice?: string;
  cover?: boolean;
}) {
  const time = useCurrentFrame(),
    f = cover ? data.cover.frame : time;
  const canvas = useRef<HTMLCanvasElement>(null);
  const stage = useMemo(() => compileStage(data), [data]);
  const cues = useMemo(() => {
    let offset = 0;
    return shots.flatMap((s) => {
      const start = offset;
      offset += s.frames;
      return s.cues.map((c) => ({ at: start + c.at, text: c.text }));
    });
  }, [shots]);
  const caption = cues.filter((c) => c.at <= f).at(-1);
  useLayoutEffect(() => {
    const ctx = canvas.current!.getContext('2d')!;
    const { pose, project, value, zoom } = stage.sample(f);
    ctx.save();
    ctx.fillStyle = paper;
    ctx.fillRect(0, 0, 1080, 1440);
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, 1080, cover ? 1440 : 1200);
    ctx.clip();
    if (cover) ctx.translate(0, 142);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    for (const o of data.objects) {
      const g = pose(o.group);
      const alpha = g.alpha * value(o.alpha);
      if (alpha < 0.001 || g.k <= 0) continue;
      const p = o.points.map(value);
      const pt = (x: number, y: number, z: number) => (o.screen ? [x, y] : project(g, x, y, z));
      const [x, y, z, w, h] = p,
        [px, py] = pt(x, y, z);
      const k = o.screen ? 1 : g.k * zoom;
      ctx.globalAlpha = Math.min(1, alpha);
      ctx.fillStyle =
        o.colorTo && o.fill ? tint(o.fill, o.colorTo, value(o.mix)) : (o.fill ?? carbon);
      ctx.strokeStyle = o.stroke ?? carbon;
      ctx.lineWidth = Math.max(0.7, value(o.width) * Math.min(2, k));
      ctx.setLineDash(o.dash ? [7, 8] : []);
      if (o.kind === 'label') {
        const text =
          o.value == null ? (o.text ?? '') : value(o.value).toFixed(o.digits ?? 0) + (o.text ?? '');
        const size = w * k;
        if (size < 6) continue;
        ctx.font = 'bold ' + size + 'px ' + (/[一-鿿]/.test(text) ? sans : ms);
        ctx.textAlign = o.align ?? 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(text, px, py);
        continue;
      }
      ctx.beginPath();
      if (o.kind === 'dot') ctx.arc(px, py, Math.max(0, w * k), 0, Math.PI * 2);
      else {
        ctx.moveTo(px, py);
        const more = (a: number, b: number, c: number) => {
          const q = pt(a, b, c);
          ctx.lineTo(q[0], q[1]);
        };
        if (o.kind === 'rect') {
          more(x + w, y, z);
          more(x + w, y + h, z);
          more(x, y + h, z);
        } else for (let i = 3; i < p.length; i += 3) more(p[i], p[i + 1], p[i + 2]);
        if (o.kind !== 'line') ctx.closePath();
      }
      if (o.fill) ctx.fill();
      if (o.stroke) ctx.stroke();
    }
    ctx.restore();
    if (!cover) {
      for (const [from, to] of [
        [0, 70],
        [1201, 1150],
      ]) {
        const wash = ctx.createLinearGradient(0, from, 0, to);
        wash.addColorStop(0, paper);
        wash.addColorStop(0.55, paper + 'aa');
        wash.addColorStop(1, paper + '00');
        ctx.fillStyle = wash;
        ctx.fillRect(0, from, 1080, to - from);
      }
      ctx.fillStyle = paper;
      ctx.fillRect(0, 0, 1080, 37);
    }
    function title(text: string, y: number, size: number, color: string) {
      ctx.font = 'bold ' + size + 'px ' + (/[一-鿿]/.test(text) ? sans : ms);
      ctx.fillStyle = color;
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'left';
      ctx.fillText(text, 76, y, 933);
    }
    if (cover) data.cover.lines.forEach((l) => title(l.text, l.y, l.size, l.color));
    else {
      const cue = data.headlines.find(([a, b]) => f >= a && f < b);
      if (cue) {
        const [a, b, t] = cue;
        ctx.globalAlpha = Math.min(1, a === 0 ? 1 : (f - a + 1) / 7, (b - f) / 7);
        title(t, 169, Math.min(109, 1480 / t.length), carbon);
      }
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#d5d4ce';
      ctx.fillRect(40, 1245, 1000, 1);
    }
    ctx.restore();
  }, [stage, f, cover, data]);
  return (
    <AbsoluteFill style={{ backgroundColor: paper }}>
      {!cover && voice && <Audio src={staticFile(voice)} />}
      <canvas width={1080} height={1440} ref={canvas} />
      {!cover && caption && <Caption text={caption.text} dark={false} minimal />}
    </AbsoluteFill>
  );
}
