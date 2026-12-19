import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const project = process.argv[2];
if (!project || project.startsWith('-')) {
  throw new Error('Usage: node scripts/sync-paced-srt.mjs <project-dir-under-out> [content.json]');
}

const repoRoot = fileURLToPath(new URL('../../', import.meta.url));
const contentPath = process.argv[3]
  ? resolve(process.argv[3])
  : resolve(repoRoot, 'out', project, '04-content.json');

const [{ outputFiles: schemaOut }, { outputFiles: timelineOut }] = await Promise.all([
  build({
    entryPoints: [fileURLToPath(new URL('../src/genres/github-weekly-roundup/schema.ts', import.meta.url))],
    bundle: true,
    format: 'esm',
    platform: 'node',
    write: false,
  }),
  build({
    entryPoints: [fileURLToPath(new URL('../src/genres/github-weekly-roundup/timeline.ts', import.meta.url))],
    bundle: true,
    format: 'esm',
    platform: 'node',
    write: false,
  }),
]);

const { githubWeeklyRoundupSchema } = await import(
  'data:text/javascript;base64,' + Buffer.from(schemaOut[0].contents).toString('base64')
);
const { buildTimeline } = await import(
  'data:text/javascript;base64,' + Buffer.from(timelineOut[0].contents).toString('base64')
);

const raw = JSON.parse(await readFile(contentPath, 'utf8'));
const parsed = githubWeeklyRoundupSchema.parse(raw);
const { segments, totalFrames } = buildTimeline(parsed);
const fps = 30;

const srtTime = (frame) => {
  const ms = Math.round((frame * 1000) / fps);
  const parts = [Math.floor(ms / 3600000), Math.floor(ms / 60000) % 60, Math.floor(ms / 1000) % 60];
  return parts.map((part) => String(part).padStart(2, '0')).join(':') + ',' + String(ms % 1000).padStart(3, '0');
};

const cues = segments.flatMap((segment) =>
  segment.localSubtitles.map((cue) => ({
    text: cue.text,
    startFrame: segment.startFrame + cue.startFrame,
    endFrame: segment.startFrame + cue.endFrame,
  })),
);

const srt = cues
  .map(({ startFrame, endFrame, text }, index) => `${index + 1}\n${srtTime(startFrame)} --> ${srtTime(endFrame)}\n${text}\n`)
  .join('\n');

const outputDir = resolve(repoRoot, 'out', project);
await mkdir(outputDir, { recursive: true });
await writeFile(resolve(outputDir, 'captions.srt'), srt);
console.log(`Synced ${cues.length} cues to out/${project}/captions.srt · ${totalFrames} frames · ${(totalFrames / fps).toFixed(3)}s`);
