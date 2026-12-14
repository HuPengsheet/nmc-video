import { readdirSync, readFileSync } from 'node:fs';

// Embed this factory verbatim in the HTML. Keep it independent of Node and the DOM.
export function createModel() {
  const columns = ['序号', '时间戳', '内容', '画面描述', '需要什么素材', '素材', '渲染后的视频', '备注'];
  const stages = ['写稿子', '生成分镜', '生成视频'];
  const fields = ['timestamp', 'content', 'description', 'materials', 'assets', 'video', 'notes'];

  function record(obj, name) {
    if (!obj || typeof obj !== 'object' || Array.isArray(obj)) throw Error(name + ' 必须是对象');
    return obj;
  }
  function strings(obj, names) {
    return Object.fromEntries(names.map(key => {
      const value = obj[key] === undefined ? '' : obj[key];
      if (typeof value !== 'string') throw Error(key + ' 必须是字符串');
      return [key, value];
    }));
  }
  function row(input = {}, number = 1) {
    const data = { number, ...strings(record(input, '分镜'), fields) };
    data.shotId = input.shotId ?? crypto.randomUUID();
    if (typeof data.shotId !== 'string' || !data.shotId.trim()) throw Error('无效 shotId');
    if (input.direction != null) {
      const d = record(input.direction, '镜头调度');
      const { groupId, scene, action, text } = strings(d, ['groupId', 'scene', 'action', 'text']);
      const cueFrame = d.cueFrame ?? 0;
      if (!groupId.trim() || !scene.trim() || !action.trim() || !Number.isSafeInteger(cueFrame) || cueFrame < 0)
        throw Error('镜头调度需要 groupId、scene、action 和有效的 cueFrame');
      data.direction = { groupId, scene, action, text, cueFrame };
    }
    return data;
  }
  function renumber(data) {
    data.chapters.flatMap(c => c.rows).forEach((r, i) => { r.number = i + 1; });
    return data;
  }
  function normalize(input) {
    record(input, '分镜表');
    const { schemaVersion = 1, revision = 0, stage = 1, chapters } = input;
    if (schemaVersion !== 1 || !Number.isSafeInteger(revision) || revision < 0 ||
        !Number.isInteger(stage) || !stages[stage - 1] || !Array.isArray(chapters)) {
      throw Error('请检查 schemaVersion、revision、stage 和 chapters');
    }
    const meta = strings({ style: 'tactile-canvas', ...input },
      ['projectId', 'updatedAt', 'title', 'summary', 'style', 'stageNote']);
    if (meta.updatedAt && !Number.isFinite(Date.parse(meta.updatedAt))) throw Error('updatedAt 日期无效');
    let index = 0;
    const ids = new Set();
    return renumber({
      schemaVersion, revision, ...meta, stage,
      chapters: chapters.map(c => {
        if (!Array.isArray(record(c, '章节').rows)) throw Error('章节缺少 rows');
        return { ...strings(c, ['title', 'range', 'opinion']), rows: c.rows.map(r => {
          index++;
          const shot = row(record(r, '分镜').shotId == null ? { ...r, shotId: 'legacy-' + index } : r);
          if (ids.has(shot.shotId)) throw Error('重复 shotId ' + shot.shotId);
          ids.add(shot.shotId);
          return shot;
        }) };
      }),
    });
  }
  // Full snapshots must not silently turn missing human fields into empty strings.
  // Partial inputs (init, new rows) go through normalize instead.
  function snapshot(raw) {
    if (raw?.schemaVersion !== 1 || raw.revision === undefined || raw.stage === undefined ||
        ['title', 'updatedAt', 'summary', 'style', 'stageNote'].some(k => typeof raw[k] !== 'string')) {
      throw Error('分镜表元信息不完整或版本不支持');
    }
    // 旧版第 3 步和第 4 步均归入生成视频。仅在读取旧快照时迁移。
    const data = normalize(raw.stage === 4 ? { ...raw, stage: 3 } : raw);
    for (const c of raw.chapters) {
      if (['title', 'range', 'opinion'].some(k => typeof c[k] !== 'string')) {
        throw Error('章节信息不完整');
      }
      if (c.rows.some(r => fields.some(k => typeof r[k] !== 'string'))) {
        throw Error('分镜字段不完整');
      }
    }
    return data;
  }
  const parse = json => snapshot(JSON.parse(json));
  // Integer milliseconds keep adjacent fractional word boundaries exact.
  function interval(value) {
    const m = value.trim().match(/^(\d{2,}):([0-5]\d(?:\.\d{1,3})?)\s*[-–—~至]\s*(\d{2,}):([0-5]\d(?:\.\d{1,3})?)$/);
    if (!m) return null;
    const ms = i => Number(m[i]) * 60000 + Math.round(Number(m[i+1]) * 1000);
    return [ms(1), ms(3)];
  }
  function clock(ms) {
    const pad = n => String(n).padStart(2, '0');
    return pad(Math.floor(ms/60000)) + ':' + pad(Math.floor(ms/1000)%60) +
      (ms%1000 ? '.' + String(ms%1000).padStart(3, '0') : '');
  }
  function validPath(path) {
    return !/[:\\?#\x00-\x1f]/.test(path) && path === path.trim() &&
      path.split('/').every(p => p && p !== '..' && p !== '.');
  }
  function assetList(value) {
    return String(value || '').split(/\r?\n/).map(s => s.trim()).filter(Boolean);
  }
  function mediaKind(path) {
    const ext = path.toLowerCase().match(/\.([a-z0-9]+)$/)?.[1] || '';
    if (['png', 'jpg', 'jpeg', 'webp', 'gif'].includes(ext)) return 'image';
    if (['mp4', 'm4v', 'webm', 'mov'].includes(ext)) return 'video';
    if (['mp3', 'wav', 'm4a', 'ogg'].includes(ext)) return 'audio';
    return 'file';
  }
  function detectTemplate(description, templates = []) {
    const text = String(description || '');
    if (!text.trim() || !templates.length) return null;
    const byId = new Map(templates.map(t => [t.id, t]));
    const explicit = text.match(/\[模板\]\s*([A-Za-z][A-Za-z0-9_-]*)/);
    if (explicit && byId.has(explicit[1])) return byId.get(explicit[1]);
    const sorted = templates.slice().sort((a, b) => b.id.length - a.id.length);
    for (const t of sorted) {
      if (new RegExp('(^|[^A-Za-z0-9_])' + t.id + '([^A-Za-z0-9_]|$)').test(text)) return t;
    }
    return null;
  }
  function validate(input, styles) {
    const errors = [], warnings = [];
    const error = (message, rows = []) => errors.push({ message, rows });
    const warn = (message, rows = []) => warnings.push({ message, rows });
    let data;
    try { data = normalize(input); }
    catch (e) { error(e.message); return { errors, warnings, duration: 0 }; }
    if (!styles.includes(data.style)) warn('未注册风格 ' + data.style);
    let previous, duration = 0;
    for (const r of data.chapters.flatMap(c => c.rows)) {
      const n = r.number;
      if (assetList(r.assets).some(p => !validPath(p))) error('素材须为项目内相对路径', [n]);
      if (r.video && !validPath(r.video)) error('视频须为项目内相对路径', [n]);
      const span = interval(r.timestamp);
      if (!span) {
        if (r.timestamp) error('时间戳格式应为 00:00–00:06', [n]);
        else if (data.stage >= 3) error('待对齐时间戳', [n]);
        previous = undefined;
        continue;
      }
      const [start, end] = span;
      if (n === 1 && start !== 0) error('首行未从 00:00 开始', [1]);
      if (previous !== undefined && start !== previous) {
        error(start > previous ? '时间戳断档' : '时间戳重叠', [n - 1, n]);
      }
      previous = end;
      if (start >= end) { error('起止倒置或时长为零', [n]); continue; }
      if (end - start > 12000) warn('单镜超过 12 秒', [n]);
      duration = Math.max(duration, end);
    }
    return { errors, warnings, duration };
  }
  function stageLabel(data) {
    return '第 ' + data.stage + ' 步 · ' + stages[data.stage-1] +
      (data.stageNote ? '（' + data.stageNote + '）' : '');
  }
  function filterChapter(chapter, { query = '', todo, video, issues }) {
    const term = query.trim().toLowerCase();
    const matches = value => String(value).toLowerCase().includes(term);
    const chapterMatch = [chapter.title, chapter.range, chapter.opinion].some(matches);
    // A chapter can have its own outstanding work even if none of its rows do.
    const showHeader = chapterMatch && !video && !issues && (!todo || !!chapter.opinion.trim());
    function showRow(r, flagged) {
      if ((todo && !r.notes.trim()) || (video && !r.video) || (issues && !flagged)) return false;
      return chapterMatch || matches(r.number) || fields.some(key => matches(r[key]));
    }
    return { showHeader, showRow };
  }
  function splitPoint(content, cursor) {
    const at = cursor > 0 && cursor < content.length ? cursor :
      content.match(/^[^。！？]*[。！？]+/)?.[0].length;
    if (!at || at >= content.length || !content.slice(0, at).trim() || !content.slice(at).trim()) return null;
    return at;
  }
  function joinContent(parts) {
    return parts.map(s => s.trim()).filter(Boolean).reduce((acc, part) => {
      if (!acc) return part;
      const glue = /[A-Za-z0-9]$/.test(acc) && /^[A-Za-z0-9]/.test(part) ? ' ' : '';
      return acc + glue + part;
    }, '');
  }
  function mergeRows(list) {
    if (!Array.isArray(list) || list.length < 2) throw Error('至少选择 2 行才能合并');
    const unique = key => [...new Set(list.map(r => r[key].trim()).filter(Boolean))];
    let timestamp = '';
    const spans = list.map(r => r.timestamp.trim() ? interval(r.timestamp) : null);
    if (spans.every(Boolean)) {
      const contiguous = spans.every(([s, e], i) => s < e && (i === 0 || s === spans[i - 1][1]));
      if (contiguous) timestamp = clock(spans[0][0]) + '–' + clock(spans[spans.length - 1][1]);
    }
    const distinctVideos = unique('video');
    const mergedAssets = [...new Set(list.flatMap(r => assetList(r.assets)))];
    return {
      row: row({
        shotId: list[0].shotId,
        timestamp,
        content: joinContent(list.map(r => r.content)),
        description: unique('description').join('\n'),
        materials: unique('materials').join('\n'),
        assets: mergedAssets.join('\n'),
        video: distinctVideos.length === 1 ? distinctVideos[0] : '',
        notes: unique('notes').join('\n'),
      }, list[0].number),
      videoConflict: distinctVideos.length > 1,
      timestampCleared: list.some(r => r.timestamp.trim()) && !timestamp,
    };
  }
  return { columns, stages, fields, row, renumber, normalize, snapshot, parse, interval, clock,
    validPath, assetList, mediaKind, detectTemplate, validate, stageLabel, filterChapter, splitPoint, mergeRows };
}

export const model = createModel();
export const { columns: COLUMNS, stages: STAGES, normalize: normalizeStoryboard } = model;

export function registeredStyleIds() {
  const source = readFileSync(new URL('../../nmc-motion/src/styles/index.ts', import.meta.url), 'utf8');
  const registry = source.match(/export const STYLES\b[^=]*=\s*\{([^}]*)\}/)?.[1];
  if (!registry) throw Error('无法读取 nmc-motion 风格注册表');
  return Array.from(registry.matchAll(/['"]?([\w-]+)['"]?\s*:/g), m => m[1]);
}

export function registeredTemplates() {
  const root = new URL('../../nmc-motion/src/templates/', import.meta.url);
  return readdirSync(root, { withFileTypes: true })
    .filter(entry => entry.isDirectory())
    .map(entry => {
      const src = readFileSync(new URL(entry.name + '/manifest.ts', root), 'utf8');
      const pick = key => src.match(new RegExp(`\\b${key}\\s*:\\s*(['"])((?:\\\\.|(?!\\1).)*)\\1`))?.[2] ?? '';
      return { id: pick('id'), zhName: pick('zhName'), desc: pick('desc') };
    })
    .filter(item => item.id)
    .sort((a, b) => a.id.localeCompare(b.id));
}

export function validateStoryboard(data, { registeredStyles = registeredStyleIds() } = {}) {
  return model.validate(data, Array.from(registeredStyles));
}
