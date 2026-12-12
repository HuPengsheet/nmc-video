import { randomUUID } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync, renameSync, rmSync, existsSync, realpathSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { normalizeStoryboard } from './schema.mjs';
import { parseStoryboardHtml, renderStoryboardHtml } from './html.mjs';

export function readStoryboard(filePath) {
  return parseStoryboardHtml(readFileSync(filePath, 'utf8'));
}

function conflict(message) {
  return Object.assign(new Error(message + '，请先重新读取并合并修改'), { status: 409 });
}

// Synchronize across independent CLI and HTTP processes, including the read/check step.
export function writeStoryboard(filePath, nextData, { expectedRevision } = {}) {
  if (!/\.html$/i.test(filePath)) throw Error('目标必须是 .html 文件');
  const file = existsSync(filePath) ? realpathSync(filePath) : resolve(filePath);
  mkdirSync(dirname(file), { recursive: true });
  const lock = file + '.lock';
  const temp = file + '.' + randomUUID() + '.tmp';
  try {
    writeFileSync(lock, String(process.pid), { flag: 'wx' });
  } catch (e) {
    if (e.code === 'EEXIST') throw conflict('另一进程正在保存');
    throw e;
  }
  try {
    const current = existsSync(file) ? readStoryboard(file) : null;
    const revision = current?.revision ?? 0;
    if (current?.projectId && nextData.projectId && current.projectId !== nextData.projectId) {
      throw conflict('项目已切换');
    }
    if (expectedRevision !== revision && !(current === null && expectedRevision === undefined)) {
      throw conflict('版本冲突，磁盘 revision ' + revision);
    }
    const data = normalizeStoryboard({
      ...nextData, projectId: current?.projectId || nextData.projectId || randomUUID(),
      revision: revision + 1, updatedAt: new Date().toISOString(),
    });
    writeFileSync(temp, renderStoryboardHtml(data), { flag: 'wx' });
    renameSync(temp, file);
    return data;
  } finally {
    rmSync(temp, { force: true });
    rmSync(lock, { force: true });
  }
}

export function initStoryboard(file, { title, style = 'tactile-canvas', force = false }) {
  if (!title?.trim()) throw Error('需要 --title 标题');
  if (existsSync(file) && !force) throw Error('文件已存在，确认重建时使用 --force');
  const expectedRevision = existsSync(file) ? readStoryboard(file).revision : 0;
  return writeStoryboard(file, { title, style, chapters: [{ title: '一、开场', rows: [{}] }] },
    { expectedRevision });
}
