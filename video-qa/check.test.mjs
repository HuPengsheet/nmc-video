import { writeStoryboard } from '../storyboard/lib/io.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const script = fileURLToPath(new URL('./check.mjs', import.meta.url));

function setup(t, audio) {
  const dir = mkdtempSync(join(tmpdir(), 'video-qa-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const file = join(dir, '测试 片.mp4');
  execFileSync('ffmpeg', ['-v', 'error', '-f', 'lavfi', '-i', 'color=s=96x54:r=25',
    ...(audio ? ['-f', 'lavfi', '-i', audio] : []), '-t', '1', '-c:v', 'mpeg4', file]);
  const run = (...args) => spawnSync(process.execPath, [script, file, ...args], { encoding: 'utf8' });
  return { file, run, qc: join(dir, 'qc') };
}

test('有声片完整计帧、测响度，保留人工结论和旧报告', t => {
  const { run, qc } = setup(t, 'sine=frequency=440');
  const result = run('--size', '96x54', '--fps', '25', '--frames', '25');
  assert.equal(result.status, 0, result.stderr);
  const report = join(qc, readdirSync(qc)[0], 'review.md');
  const text = readFileSync(report, 'utf8');
  assert.match(text, /结论：待验收/);
  assert.deepEqual([...text.matchAll(/^\| (Q[1-8]) \|/gm)].map(m => m[1]),
    ['Q1', 'Q2', 'Q3', 'Q4', 'Q5', 'Q6', 'Q7', 'Q8']);
  const link = text.match(/\[视频验收标准\]\(([^)]+)\)/)[1];
  assert.equal(resolve(dirname(report), decodeURIComponent(link)), join(dirname(script), 'acceptance-standard.md'));
  assert.match(text, /视频编码 mpeg4，音频编码 aac/);
  assert.match(text, /SHA-256 [0-9a-f]{64}/);
  assert.match(text, /-?[\d.]+ LUFS.*dBTP/);
  const mismatch = run('--size', '54x96', '--fps', '30', '--frames', '30');
  assert.equal(mismatch.status, 1);
  assert.match(mismatch.stdout, /尺寸不符、平均帧率异常、计划帧数不符/);
  assert.equal(readdirSync(qc).length, 2);
  const failed = readdirSync(qc).map(d => join(qc, d, 'review.md')).find(path => path !== report);
  assert.match(readFileSync(failed, 'utf8'), /结论：退回修改/);
  assert.equal(readFileSync(report, 'utf8'), text);
});

test('缺音轨需明确允许静音', t => {
  const { run } = setup(t);
  const result = run();
  assert.equal(result.status, 1);
  assert.match(result.stdout, /缺少音轨/);
  assert.equal(run('--allow-silent').status, 0);
});

test('首轨全静音和损坏文件不能通过', t => {
  const { run, file } = setup(t, 'anullsrc');
  const silent = run();
  assert.equal(silent.status, 1);
  assert.match(silent.stdout, /首轨全静音/);
  writeFileSync(file, 'broken');
  const broken = run();
  assert.equal(broken.status, 1);
  assert.match(broken.stderr, /技术检查未完成/);
});

test('先逐镜再总体，未绑定镜头和跨章过渡均保留', t => {
  const { file, run, qc } = setup(t);
  writeStoryboard(join(dirname(file), 'storyboard.html'), {
    title: '审片', chapters: [
      { rows: [{ video: 'clips/1.mp4' }, { timestamp: '00:00.3–00:00.5' }] },
      { rows: [{ timestamp: '00:00.5–00:01' }] },
    ],
  });
  const result = run('--allow-silent');
  assert.equal(result.status, 0, result.stderr);
  const report = readFileSync(join(qc, readdirSync(qc)[0], 'review.md'), 'utf8');
  assert.match(report, /revision 1，3 镜，2 处过渡/);
  assert.match(report, /第一轮[\s\S]*镜 1 .*clips\/1.mp4[\s\S]*镜 2 .*未绑定[\s\S]*镜 3 [\s\S]*第二轮[\s\S]*1 → 2 .*00:00.300[\s\S]*2 → 3（跨章） .*00:00.500[\s\S]*完整看听与八项汇总/);
  assert.equal(report.match(/^\| \d+ → /gm).length, 2);
});

test('片种支持手动指定镜数，单镜无需过渡', t => {
  const { run, qc } = setup(t);
  for (const n of [1, 8]) {
    const result = run('--allow-silent', '--shots', String(n));
    assert.equal(result.status, 0, result.stderr);
    const text = readFileSync(result.stdout.trim().split('记录见 ').at(-1), 'utf8');
    assert.equal(text.match(/^\| 镜 \d+/gm).length, n);
    assert.equal((text.match(/^\| \d+ → /gm) || []).length, n - 1);
    if (n === 1) assert.match(text, /无相邻镜头/);
  }
  assert.equal(run('--shots', '0').status, 1);
  assert.equal(run('--storyboard', join(qc, 'missing.html')).status, 1);
  assert.equal(readdirSync(qc).length, 2);
});
