import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const issue = process.argv[2] ?? '2026-w50-github-weekly';
if (issue !== '2026-w50-github-weekly' && issue !== '2026-w51-github-weekly') {
  throw new Error('Usage: node scripts/sync-paced-srt.mjs [2026-w50-github-weekly|2026-w51-github-weekly]');
}

const isW51 = issue === '2026-w51-github-weekly';
const timelinePath = isW51 ? 'episodes/2026-w51/timeline.ts' : 'timeline.ts';
// Read the same validated timeline as Remotion, independent of the launch directory.
const { outputFiles } = await build({
  entryPoints: [fileURLToPath(new URL(`../src/genres/github-weekly-roundup/${timelinePath}`, import.meta.url))],
  bundle: true,
  format: 'esm',
  platform: 'node',
  write: false,
});
const timeline = await import(
  'data:text/javascript;base64,' + Buffer.from(outputFiles[0].contents).toString('base64')
);
const { segments, totalFrames, fps } = isW51
  ? { segments: timeline.W51_SEGMENTS, totalFrames: timeline.W51_TOTAL_FRAMES, fps: timeline.w51AudioManifest.fps }
  : { segments: timeline.PACED_SEGMENTS, totalFrames: timeline.TOTAL_FRAMES, fps: timeline.audioManifest.fps };

const srtTime = (frame) => {
  const ms = Math.round(frame * 1000 / fps);
  const parts = [Math.floor(ms / 3600000), Math.floor(ms / 60000) % 60, Math.floor(ms / 1000) % 60];
  return parts.map((part) => String(part).padStart(2, '0')).join(':') + ',' + String(ms % 1000).padStart(3, '0');
};

const cues = segments.flatMap(({subtitleTimeline}) => subtitleTimeline);
const srt = cues.map(({startFrame, endFrame, text}, index) =>
  `${index + 1}\n${srtTime(startFrame)} --> ${srtTime(endFrame)}\n${text}\n`,
).join('\n');

const output = new URL(`../../out/${issue}/`, import.meta.url);
await mkdir(output, { recursive: true });
await writeFile(new URL('captions.srt', output), srt);
console.log(`Synced ${cues.length} cues to out/${issue}/captions.srt · ${totalFrames} frames · ${(totalFrames / fps).toFixed(3)}s`);
