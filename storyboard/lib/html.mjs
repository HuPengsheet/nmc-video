import { readFileSync } from 'node:fs';
import { createModel, model, registeredStyleIds, registeredTemplates } from './schema.mjs';
import { startEditor } from './editor.mjs';

const css = readFileSync(new URL('./style.css', import.meta.url), 'utf8');
const styles = registeredStyleIds();
const templates = registeredTemplates();

// The offline download and the CLI use exactly the same document renderer.
function createView(model) {
  function escape(value) {
    return String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;').replaceAll('"', '&quot;');
  }
  function media(path, version) {
    return path.split('/').map(encodeURIComponent).join('/') + '?v=' + version;
  }
  function source(data, css, script) {
    const tables = data.chapters.map(c => {
      const name = escape(c.title + ' · ' + (c.range || '待对齐'));
      return `<section><h2>${name}</h2><div class="scroll">\x3ctable class="storyboard-table">
<thead><tr>${model.columns.map(k => '\x3cth scope="col">' + k + '</th>').join('')}</tr></thead>
<tbody><tr>\x3ctd colspan="${model.columns.length}"><b>本章总体意见（${name}）</b><p>${escape(c.opinion)}</p></td></tr>
${c.rows.map(r => '<tr><td>' + r.number + '</td>' + model.fields.map(key => {
        if (key === 'video' && model.validPath(r.video)) {
          return `<td><video controls muted preload="metadata" src="${media(r.video, data.revision)}"></video></td>`;
        }
        if (key === 'assets') {
          const items = model.assetList(r.assets).map(p => {
            if (!model.validPath(p)) return escape(p);
            const src = media(p, data.revision);
            const kind = model.mediaKind(p);
            if (kind === 'image') return `<img src="${src}" alt="${escape(p)}">`;
            if (kind === 'video') return `<video controls muted preload="metadata" src="${src}"></video>`;
            if (kind === 'audio') return `<audio controls preload="metadata" src="${src}"></audio>`;
            return escape(p);
          });
          return '<td>' + items.join('<br>') + '</td>';
        }
        return '<td>' + escape(r[key]) + '</td>';
      }).join('') + '</tr>').join('\n')}
</tbody></table></div></section>`;
    }).join('\n');
    const json = JSON.stringify(data, null, 2).replaceAll('<', '\\u003c');
    return `<!doctype html>
<html lang="zh-CN">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" href="data:,">
<title>${escape(data.title)} · 分镜表</title><style>${css}</style></head>
<body><main><header><h1>${escape(data.title)}</h1><p>${escape(data.summary)}</p>
全文风格：${escape(data.style)}<br>当前进度：${escape(model.stageLabel(data))}</header>
${tables}</main>
\x3cscript type="application/json" id="storyboard-data">${json}<\/script>
\x3cscript id="editor">${script}<\/script>
</body></html>
`;
  }
  return { escape, media, source };
}

export function renderStoryboardHtml(data) {
  const script = `'use strict';
const model = (${createModel})();
(${startEditor})(model, (${createView})(model), ${JSON.stringify(styles)}, ${JSON.stringify(templates)});`;
  return createView(model).source(model.normalize(data), css, script);
}

export function parseStoryboardHtml(html) {
  const blocks = [...html.matchAll(/<script type="application\/json" id="storyboard-data">([\s\S]*?)<\/script>/g)];
  if (blocks.length !== 1) throw Error('需要唯一的 storyboard-data JSON 块');
  return model.parse(blocks[0][1]);
}
