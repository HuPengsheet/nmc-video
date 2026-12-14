import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { readStoryboard } from '../storyboard/lib/io.mjs';
import { model } from '../storyboard/lib/schema.mjs';

function cell(text) {
  return text.replaceAll('|', '&#124;').replace(/[\r\n]+/g, ' ');
}

export function reviewPlan(file, { storyboard, shots }) {
  if (shots !== undefined && storyboard !== undefined) throw Error('--shots 和 --storyboard 只能选一个');
  if (shots !== undefined) {
    if (!/^[1-9]\d*$/.test(shots) || !Number.isSafeInteger(+shots)) throw Error('--shots 须为正整数');
    return { rows: Array.from({ length: +shots }, (_, i) => ({ number: i + 1 })) };
  }
  const path = storyboard ?? join(dirname(file), 'storyboard.html');
  if (storyboard === undefined && !existsSync(path)) return null;
  const board = readStoryboard(path);
  const rows = board.chapters.flatMap((chapter, i) => chapter.rows.map(row => ({ ...row, chapter: i + 1 })));
  if (!rows.length) throw Error('分镜表没有镜头');
  return { rows, revision: board.revision, title: board.title };
}

export function fillReview(template, plan) {
  if (!plan) return template;
  const { rows, revision, title } = plan;
  const source = revision === undefined ? '手动指定镜数' : cell(title) + ' · revision ' + revision;
  const shots = rows.map(row => {
    const clip = row.chapter ? cell(row.video || '未绑定') : '';
    return `| 镜 ${row.number} | ${cell(row.timestamp || '')} | ${clip} | 待查 | |`;
  });
  const cuts = rows.slice(1).map((row, i) => {
    const previous = rows[i];
    const cross = row.chapter !== previous.chapter ? '（跨章）' : '';
    const time = model.interval(row.timestamp || '');
    const cue = time ? model.clock(time[0]) : '待定位';
    return `| ${previous.number} → ${row.number}${cross} | ${cue} | | 待查 | |`;
  });
  return template
    .replace('分镜来源待填', () => source + '，' + shots.length + ' 镜，' + cuts.length + ' 处过渡')
    .replace('| 镜 __ | | | 待查 | |', () => shots.join('\n'))
    .replace('| __ → __ | | | 待查 | |', cuts.join('\n') || '| 单镜 | — | — | 不适用 | 无相邻镜头 |');
}
