import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { mkdir, mkdtemp, readFile, stat, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fillReview, reviewPlan } from './review.mjs';
import { parseArgs } from 'node:util';

function run(tool, args) {
  const { error, status, stdout, stderr } = spawnSync(tool, args, { encoding: 'utf8' });
  if (error) throw error;
  if (status !== 0) throw new Error(stderr.trim() || tool + ' 执行失败');
  return { stdout, stderr };
}

// FFmpeg 9 移除了 -vsync，旧版则不认识 -fps_mode。仅在选项不支持时回退。
function decode(input, output) {
  const withTiming = (...args) => run('ffmpeg', [...input, ...args, ...output]);
  try {
    return withTiming('-fps_mode', 'passthrough');
  } catch (error) {
    if (!/Unrecognized option ['"]?fps_mode/.test(error.message)) throw error;
    return withTiming('-vsync', '0');
  }
}

async function check() {
  const { positionals, values } = parseArgs({ allowPositionals: true, options: {
    size: { type: 'string' }, fps: { type: 'string' }, frames: { type: 'string' },
    storyboard: { type: 'string' }, shots: { type: 'string' },
    qc: { type: 'string' }, 'allow-silent': { type: 'boolean' },
  } });
  const { size, fps, frames } = values;
  if (positionals.length !== 1 || (size !== undefined && !/^[1-9]\d*x[1-9]\d*$/.test(size))
      || (fps !== undefined && !(Number.isFinite(+fps) && +fps > 0))
      || (frames !== undefined && !(Number.isSafeInteger(+frames) && +frames > 0))) {
    throw new Error('用法 npm run video:qa -- 成片.mp4 [--size 1080x1920] [--fps 30] [--frames 1110] [--allow-silent] [--qc 目录] [--storyboard 分镜表.html | --shots 镜数]');
  }
  const file = resolve(positionals[0]);
  const plan = reviewPlan(file, values);
  const before = await stat(file);
  const hash = createHash('sha256');
  for await (const chunk of createReadStream(file)) hash.update(chunk);
  const id = hash.digest('hex');
  const { streams, format } = JSON.parse(run('ffprobe', [
    '-v', 'error', '-show_streams', '-show_format', '-of', 'json', file,
  ]).stdout);
  const video = streams.find(s => s.codec_type === 'video' && !s.disposition?.attached_pic);
  if (!video) throw new Error('没有视频流');
  const audio = streams.filter(s => s.codec_type === 'audio');
  // 同一次解码中计帧和测量首条音轨，保留原始帧时间戳，避免补帧。
  const { stdout, stderr } = decode([
    '-hide_banner', '-nostdin', '-nostats', '-xerror', '-progress', 'pipe:1', '-i', file,
    '-map', '0:' + video.index, '-map', '0:a?',
  ], [
    ...(audio.length ? ['-filter:a:0', 'loudnorm=print_format=json'] : []),
    '-f', 'null', '-',
  ]);
  const count = Number([...stdout.matchAll(/^frame=(\d+)/gm)].at(-1)?.[1]);
  if (!count || !stdout.includes('progress=end')) throw new Error('完整解码未取得有效帧数');
  const [num, den] = video.avg_frame_rate.split('/').map(Number);
  const rate = num / den;
  const actualSize = video.width + 'x' + video.height;
  const problems = [];
  if (size && size !== actualSize) problems.push('尺寸不符');
  if (!Number.isFinite(rate) || rate <= 0 || (fps && Math.abs(rate - Number(fps)) > 0.001)) problems.push('平均帧率异常');
  if (frames && count !== Number(frames)) problems.push('计划帧数不符');
  if (video.nb_frames && count !== Number(video.nb_frames)) problems.push('解码帧数与封装记录不符');
  let sound = '无音轨';
  if (audio.length) {
    const metrics = stderr.match(/\{\s*"input_i"[^}]*\}/)?.[0];
    if (!metrics) throw new Error('未取得响度数据');
    const { input_i, input_tp } = JSON.parse(metrics);
    sound = audio.length + ' 条音轨，首轨 ' + input_i + ' LUFS，真峰值 ' + input_tp + ' dBTP';
    if (!values['allow-silent'] && input_tp === '-inf') problems.push('首轨全静音');
  } else if (!values['allow-silent']) problems.push('缺少音轨');
  const after = await stat(file);
  if (before.ino !== after.ino || before.ctimeMs !== after.ctimeMs) throw new Error('检查期间文件已变化，请重新运行');
  const summary = [
    '## 技术检查',
    '',
    '- 文件 ' + file,
    '- SHA-256 ' + id,
    '- 检查时间 ' + new Date().toISOString(),
    '- 计划 ' + [size, fps && fps + ' fps', frames && frames + ' 帧'].map(v => v || '待核对').join(' / '),
    '- 视频编码 ' + video.codec_name + '，音频编码 ' + (audio.map(s => s.codec_name).join(' / ') || '无'),
    '- 实测 ' + actualSize + ' / ' + rate.toFixed(3) + ' fps（平均） / ' + count + ' 帧 / ' + format.duration + ' 秒',
    '- 完整解码成功，' + sound + (values['allow-silent'] ? '（允许静音）' : ''),
    '- 技术结果 ' + (problems.join('、') || '已检查项未发现异常'),
  ].join('\n');
  const template = await readFile(new URL('./video-checklist.md', import.meta.url), 'utf8');
  const qc = resolve(values.qc ?? join(dirname(file), 'qc'));
  await mkdir(qc, { recursive: true });
  const dir = await mkdtemp(join(qc, id.slice(0, 12) + '-'));
  const report = join(dir, 'review.md');
  const standard = fileURLToPath(new URL('./acceptance-standard.md', import.meta.url));
  const link = relative(dir, standard).split(sep).map(encodeURIComponent).join('/');
  const form = fillReview(template, plan).replace('(acceptance-standard.md)', '(' + link + ')')
    .replace('结论：待验收', problems.length ? '结论：退回修改' : '结论：待验收');
  await writeFile(report, form + '\n' + summary + '\n');
  console.log(summary + (problems.length ? '\n退回修改' : '\n待人工验收') + '，记录见 ' + report);
  if (problems.length) process.exitCode = 1;
}

check().catch(error => {
  console.error('技术检查未完成，' + error.message);
  process.exitCode = 1;
});
