#!/usr/bin/env node
import { parseArgs } from 'node:util';
import { readFileSync } from 'node:fs';
import { initStoryboard, readStoryboard, writeStoryboard } from './lib/io.mjs';
import { model, validateStoryboard } from './lib/schema.mjs';
import { applyPatch } from './lib/patch.mjs';
import { createStoryboardServer } from './lib/server.mjs';

function inspect(data, command, json) {
  const report = validateStoryboard(data);
  if (json) return console.log(JSON.stringify({ ...data, validation: report }, null, 2));
  if (command === 'inspect') {
    console.log(`${data.title} · revision ${data.revision} · ${data.updatedAt}
全文风格：${data.style}
当前进度：${model.stageLabel(data)}
${data.chapters.length} 章 · ${data.chapters.flatMap(c => c.rows).length} 镜 · ${model.clock(report.duration)}`);
    if (data.summary) console.log(data.summary);
    data.chapters.forEach((c, i) => {
      console.log(`\n[${i+1}] ${c.title} · ${c.range} · ${c.rows.length} 镜 · ${c.rows.filter(r => r.video).length} 条视频`);
      if (c.opinion.trim()) console.log('本章总体意见：' + c.opinion);
      for (const r of c.rows) if (r.notes.trim()) console.log('第 ' + r.number + ' 行备注：' + r.notes);
    });
  }
  for (const [name, items] of [['错误', report.errors], ['提醒', report.warnings]]) {
    for (const item of items) console.log(name, item.rows.join('、'), item.message);
  }
  console.log('校验结果：%d 错误，%d 提醒', report.errors.length, report.warnings.length);
}

function main() {
  const string = { type: 'string' };
  const { positionals: [command, file, extra], values } = parseArgs({ allowPositionals: true, options: {
    title: string, style: string, patch: string, 'expected-revision': string, port: string, host: string,
    force: { type: 'boolean' }, json: { type: 'boolean' },
  } });
  if (!file || extra) throw Error('用法：node storyboard/cli.mjs init|inspect|validate|apply|serve <file.html> [选项]');
  switch (command) {
    case 'init':
      inspect(initStoryboard(file, values), 'inspect', values.json);
      break;
    case 'inspect':
    case 'validate': {
      const data = readStoryboard(file);
      inspect(data, command, values.json);
      if (command === 'validate' && validateStoryboard(data).errors.length) process.exitCode = 1;
      break;
    }
    case 'apply': {
      const patch = JSON.parse(readFileSync(!values.patch || values.patch === '-' ? 0 : values.patch, 'utf8'));
      const expectedRevision = values['expected-revision'] === undefined
        ? patch.expectedRevision : Number(values['expected-revision']);
      if (!Number.isSafeInteger(expectedRevision) ||
          (patch.expectedRevision !== undefined && patch.expectedRevision !== expectedRevision)) {
        throw Error('请提供一致的 expectedRevision 或 --expected-revision');
      }
      const current = readStoryboard(file);
      if (current.revision !== expectedRevision) throw Error('版本冲突，请先重新读取并合并修改');
      const next = applyPatch(current, patch);
      writeStoryboard(file, next, { expectedRevision });
      inspect(readStoryboard(file), 'inspect', values.json);
      break;
    }
    case 'serve': {
      const server = createStoryboardServer(file);
      const host = values.host ?? '127.0.0.1';
      server.on('error', e => { console.error(e.message); process.exitCode = 1; });
      server.listen(Number(values.port ?? 4173), host, () =>
        console.log(`分镜表 http://${host}:${server.address().port}/  ·  Ctrl+C 停止`));
      break;
    }
    default: throw Error('未知命令 ' + command);
  }
}
try { main(); }
catch (e) { console.error(e.message); process.exitCode = 1; }
