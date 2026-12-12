const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const { bundle } = require('@remotion/bundler');
const { renderFrames, selectComposition } = require('@remotion/renderer');

const root = path.resolve(__dirname, '..');
const output = path.join(root, 'out');
const id = 'AiEditingDeckVideo';
const inputProps = { useRealRecording: false };

async function main() {
  fs.mkdirSync(output, { recursive: true });
  const work = fs.mkdtempSync(path.join(output, '.ai-editing-deck-'));
  try {
    const serveUrl = await bundle({ entryPoint: path.join(root, 'src/index.ts'), outDir: path.join(work, 'bundle') });
    const composition = await selectComposition({ id, serveUrl, inputProps });
    const framesDir = path.join(work, 'frames');
    await renderFrames({
      serveUrl, composition, inputProps, outputDir: framesDir, imageFormat: 'jpeg', jpegQuality: 90,
      concurrency: 8, muted: true, onStart: () => {},
      onFrameUpdate: n => { if (n % 300 === 0) console.log(`Rendered ${n}/${composition.durationInFrames}`); },
    });
    const frames = fs.readdirSync(framesDir).filter(file => file.endsWith('.jpeg'));
    if (frames.length !== composition.durationInFrames) {
      throw new Error(`Incomplete image sequence: ${frames.length}/${composition.durationInFrames} frames`);
    }
    const video = path.join(work, id + '.mp4');
    execFileSync('ffmpeg', [
      '-nostdin', '-loglevel', 'error', '-y',
      '-framerate', String(composition.fps),
      '-start_number', '0',
      '-i', path.join(framesDir, 'element-%04d.jpeg'),
      '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', '-preset', 'fast',
      '-movflags', '+faststart', video,
    ], { stdio: 'inherit' });
    fs.renameSync(video, path.join(output, id + '.mp4'));
  } finally {
    fs.rmSync(work, { recursive: true, force: true });
  }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
