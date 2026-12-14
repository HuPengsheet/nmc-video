import { model } from './schema.mjs';

function setFields(target, changes, allowed) {
  if (!changes || typeof changes !== 'object' || Array.isArray(changes)) throw Error('缺少 fields 对象');
  for (const [key, value] of Object.entries(changes)) {
    if (!allowed.includes(key)) throw Error('不可修改字段 ' + key);
    target[key] = value;
  }
}

// Row and chapter numbers always refer to the snapshot before this batch.
export function applyPatch(input, patch) {
  const data = model.normalize(input);
  const chapters = data.chapters.slice();
  const rows = chapters.flatMap(c => c.rows);
  const editable = ['timestamp', 'content', 'description', 'materials', 'assets', 'video', 'direction'];
  if (!Array.isArray(patch.ops) || !patch.ops.length) throw Error('需要非空 ops 数组');
  for (const { op, chapter, number, numbers, fields, path, at } of patch.ops) {
    if (op === 'header') {
      setFields(data, fields, ['title', 'summary', 'style', 'stage', 'stageNote']);
      continue;
    }
    if (op === 'addChapter') {
      const c = { rows: [] };
      setFields(c, fields, ['title', 'range']);
      data.chapters.push(c);
      continue;
    }
    if (['chapter', 'clearOpinion', 'addRow'].includes(op)) {
      const c = data.chapters[chapter - 1];
      if (!Number.isInteger(chapter) || !c) throw Error('章节不存在 ' + chapter);
      if (op === 'clearOpinion') c.opinion = '';
      if (op === 'chapter') setFields(c, fields, ['title', 'range']);
      if (op === 'addRow') {
        const r = model.row();
        setFields(r, fields, editable);
        if (at !== undefined && (!Number.isInteger(at) || at < 1 || at > c.rows.length + 1)) {
          throw Error('章节内插入位置无效');
        }
        c.rows.splice(at === undefined ? c.rows.length : at - 1, 0, r);
      }
      continue;
    }
    if (op === 'mergeRows') {
      if (!Array.isArray(numbers) || numbers.length < 2 || numbers.some(n => !Number.isInteger(n))) {
        throw Error('mergeRows 需要至少 2 个整数行号');
      }
      const targets = [...new Set(numbers)].sort((a, b) => a - b).map(n => rows[n - 1]);
      if (targets.length !== numbers.length || targets.some(r => !r)) throw Error('分镜不存在或存在重复行号');
      const host = chapters.find(c => c.rows.includes(targets[0]));
      if (!host || targets.some(r => !host.rows.includes(r))) throw Error('只能合并同一章节内的分镜');
      const indices = targets.map(r => host.rows.indexOf(r)).sort((a, b) => a - b);
      if (indices.some((idx, i) => i > 0 && idx !== indices[i - 1] + 1)) throw Error('只能合并同章内连续的分镜');
      const ordered = indices.map(idx => host.rows[idx]);
      const { row: merged } = model.mergeRows(ordered);
      host.rows.splice(indices[0], indices.length, merged);
      continue;
    }
    const row = rows[number - 1];
    const list = chapters.find(c => c.rows.includes(row))?.rows;
    if (!Number.isInteger(number) || !list) throw Error('分镜不存在或已删除 ' + number);
    switch (op) {
      case 'updateRow': setFields(row, fields, editable); break;
      case 'clearNotes': row.notes = ''; break;
      case 'bindVideo':
        if (typeof path !== 'string') throw Error('需要 path 字符串');
        row.video = path;
        break;
      case 'deleteRow': list.splice(list.indexOf(row), 1); break;
      case 'splitRow': {
        if (!Number.isInteger(at) || at <= 0 || at >= row.content.length) throw Error('拆分位置无效');
        const next = model.row({ content: row.content.slice(at) });
        row.content = row.content.slice(0, at);
        row.timestamp = '';
        delete row.direction;
        list.splice(list.indexOf(row) + 1, 0, next);
        break;
      }
      default: throw Error('未知操作 ' + op);
    }
  }
  return model.normalize(data);
}
