import { mkdirSync, writeFileSync, renameSync, rmSync } from 'node:fs';
import { dirname, join, resolve, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { execFileSync } from 'node:child_process';
import { readStoryboard } from '../../storyboard/lib/io.mjs';
import { model, validateStoryboard } from '../../storyboard/lib/schema.mjs';
import timeline from '../node_modules/.cache/nmc-direct.cjs';

const { direct, editingDemo, promptDemo, VIDEO } = timeline;
const {
  values: opts,
  positionals: [mode, source],
} = parseArgs({
  allowPositionals: true,
  options: {
    voice: { type: 'string' },
    out: { type: 'string' },
    browser: { type: 'string' },
    scale: { type: 'string' },
  },
});
const cwd = process.env.INIT_CWD ?? process.cwd();
const path = resolve(cwd, source ?? '');
const demo = source === 'editing' || source === 'prompt';
if (!source || !['plan', 'shots', 'full'].includes(mode))
  throw Error(
    '用法：npm run motion:direct -- plan|shots|full <storyboard.html|editing|prompt> [--out 目录]',
  );
const board = demo ? null : readStoryboard(path);
function fromBoard(data) {
  const { errors } = validateStoryboard(data);
  if (errors.length) throw Error(errors.map((e) => e.message).join('、'));
  return data.chapters
    .flatMap((c) => c.rows)
    .map(({ direction, timestamp, shotId, number }) => {
      const span = model.interval(timestamp);
      if (!direction || !span) throw Error('镜 ' + number + ' 缺少 direction 或对齐时间');
      const [start, end] = span.map((ms) => Math.round((ms * VIDEO.fps) / 1000));
      return { ...direction, shotId, number, frames: end - start };
    });
}
const shots = board ? fromBoard(board) : source === 'editing' ? editingDemo : promptDemo;
const props = board ? { shots, style: board.style } : { shots };
const plan = direct(shots, props.style);
const out = opts.out ? resolve(cwd, opts.out) : board ? dirname(path) : resolve(cwd, 'out', source);
const clips = plan.beats.map((b) => ({ ...b, path: 'clips/shot-' + b.number + '.mp4' }));
mkdirSync(out, { recursive: true });
writeFileSync(
  join(out, 'timeline.json'),
  JSON.stringify(
    {
      revision: board?.revision,
      fps: VIDEO.fps,
      durationInFrames: plan.durationInFrames,
      clips,
      cuts: plan.cuts,
    },
    null,
    2,
  ),
);
console.log(
  out,
  clips.length + ' 镜，' + plan.cuts.length + ' 处过渡，' + plan.durationInFrames + ' 帧',
);
if (mode !== 'plan') {
  const scale = Number(opts.scale ?? 1);
  if (!(scale > 0 && scale <= 1)) throw Error('scale 应在 (0,1] 之间');
  const voice = opts.voice && resolve(cwd, opts.voice);
  if (voice) {
    const duration = Number(
      execFileSync(
        'ffprobe',
        [
          '-v',
          'error',
          '-select_streams',
          'a:0',
          '-show_entries',
          'stream=duration',
          '-of',
          'csv=p=0',
          voice,
        ],
        { encoding: 'utf8' },
      ).trim(),
    );
    if (!Number.isFinite(duration) || Math.abs(duration * VIDEO.fps - plan.durationInFrames) > 1)
      throw Error('口播时长与分镜偏差超过一帧，请重新对齐');
  }
  const { bundle } = await import('@remotion/bundler');
  const { openBrowser, renderMedia, selectComposition } = await import('@remotion/renderer');
  const browserExecutable = opts.browser && resolve(cwd, opts.browser);
  const serveUrl = await bundle({
    entryPoint: fileURLToPath(new URL('../src/index.ts', import.meta.url)),
  });
  const puppeteerInstance = await openBrowser('chrome', { browserExecutable });
  try {
    const shared = { serveUrl, puppeteerInstance, browserExecutable, inputProps: props };
    const composition = await selectComposition({ ...shared, id: 'DirectedVideo' });
    const render = async (file, start, end) => {
      const outputLocation = join(out, file);
      mkdirSync(dirname(outputLocation), { recursive: true });
      const silent = outputLocation + '.silent.mp4';
      await renderMedia({
        ...shared,
        composition,
        scale,
        outputLocation: silent,
        codec: 'h264',
        frameRange: [start, end - 1],
        concurrency: 4,
        overwrite: true,
      });
      if (voice) {
        execFileSync('ffmpeg', [
          '-v',
          'error',
          '-y',
          '-i',
          silent,
          '-ss',
          String(start / VIDEO.fps),
          '-i',
          voice,
          '-t',
          String((end - start) / VIDEO.fps),
          '-map',
          '0:v',
          '-map',
          '1:a:0',
          '-c:v',
          'copy',
          '-c:a',
          'aac',
          outputLocation,
        ]);
        rmSync(silent);
      } else renameSync(silent, outputLocation);
      console.log(file);
    };
    if (mode === 'shots') {
      for (const clip of clips) await render(clip.path, clip.start, clip.end);
      if (board) {
        const ops = clips.map((clip) => ({
          op: 'bindVideo',
          number: clip.number,
          path: relative(dirname(path), join(out, clip.path)).split('\\').join('/'),
        }));
        if (ops.every((op) => model.validPath(op.path)))
          writeFileSync(
            join(out, 'bind.json'),
            JSON.stringify({ expectedRevision: board.revision, ops }, null, 2),
          );
      }
    } else {
      await render('directed.mp4', 0, plan.durationInFrames);
      mkdirSync(join(out, 'cuts'), { recursive: true });
      for (const { start, end, left, right } of plan.cuts) {
        execFileSync('ffmpeg', [
          '-v',
          'error',
          '-y',
          '-ss',
          String(start / VIDEO.fps),
          '-i',
          join(out, 'directed.mp4'),
          '-t',
          String((end - start) / VIDEO.fps),
          join(out, 'cuts', left + '-' + right + '.mp4'),
        ]);
      }
    }
  } finally {
    await puppeteerInstance.close({ silent: true });
  }
}
