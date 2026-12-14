// Serialized into every document. Dependencies are passed explicitly by html.mjs.
export function startEditor(model, view, styles, templates = []) {
  const { escape: esc, media } = view;
  const $ = selector => document.querySelector(selector);
  const main = $('main');
  const online = location.protocol !== 'file:';
  let data = model.parse($('#storyboard-data').textContent);
  let dirty = false, saving = false, fileHandle, lastPicked = null;
  const selected = new Set();
  const rows = () => data.chapters.flatMap(c => c.rows);
  const draftPrefix = 'storyboard:' + (data.projectId || location.pathname) + ':';
  const draftKey = draftPrefix + crypto.getRandomValues(new Uint32Array(4)).join('-');
  const options = (items, value) => items.map(t =>
    `<option ${t === value ? 'selected' : ''}>${esc(t)}</option>`).join('');
  const button = (action, label, disabled = false) =>
    `<button data-action="${action}" ${disabled ? 'disabled' : ''}>${label}</button>`;
  const input = (key, value, label) =>
    `<input data-key="${key}" aria-label="${label}" placeholder="${label}" value="${esc(value)}">`;
  const area = (key, value, label, placeholder = '') =>
    `<textarea rows="1" data-key="${key}" aria-label="${label}" placeholder="${placeholder}">${esc(value)}</textarea>`;
  const chapterLabel = c => '本章总体意见（' + c.title + ' · ' + (c.range || '待对齐') + '）';
  const tplUrl = (id, ext) => (online ? '/api/template-preview/' : 'previews/') + encodeURIComponent(id) + '.' + ext;

  function templatePreview(r) {
    const tpl = model.detectTemplate(r.description, templates);
    if (!tpl) return '';
    return `<div class="tpl-card" data-tpl="${esc(tpl.id)}">
      <div class="tpl-head"><span class="tpl-tag">模板 · ${esc(tpl.zhName)}</span><code>${esc(tpl.id)}</code><span class="grow"></span>${button('zoomTemplate', '放大')}</div>
      <video controls muted loop playsinline preload="metadata" poster="${tplUrl(tpl.id, 'jpg')}" src="${tplUrl(tpl.id, 'mp4')}"></video>
      <img class="tpl-poster" hidden src="${tplUrl(tpl.id, 'jpg')}" alt="${esc(tpl.zhName)}">
      <div class="tpl-fallback" hidden><div>${esc(tpl.desc)}</div><small>运行 npm run motion:preview 生成模板动效预览</small></div>
    </div>`;
  }
  function bindTemplatePreviews(scope = main) {
    for (const card of scope.querySelectorAll('.tpl-card')) {
      const video = card.querySelector('video');
      const poster = card.querySelector('.tpl-poster');
      const fallback = card.querySelector('.tpl-fallback');
      const zoomBtn = card.querySelector('[data-action=zoomTemplate]');
      const showFallback = () => { video.hidden = true; poster.hidden = true; fallback.hidden = false; if (zoomBtn) zoomBtn.hidden = true; };
      const showPoster = () => {
        video.hidden = true;
        if (poster.complete && poster.naturalWidth === 0) showFallback();
        else poster.hidden = false;
      };
      video.addEventListener('error', showPoster, { once: true });
      poster.addEventListener('error', () => { if (!poster.hidden) showFallback(); }, { once: true });
    }
  }
  function assetPreviews(r) {
    const items = model.assetList(r.assets);
    if (!items.length) return '';
    return items.map(p => {
      if (!model.validPath(p)) return '';
      const src = media(p, data.revision);
      const kind = model.mediaKind(p);
      const name = esc(p.split('/').pop());
      let body = `<div class="asset-file">${name}</div>`;
      if (kind === 'image') body = `<img src="${src}" alt="${esc(p)}" loading="lazy">`;
      else if (kind === 'video') body = `<video controls muted preload="metadata" src="${src}"></video>`;
      else if (kind === 'audio') body = `<audio controls preload="metadata" src="${src}"></audio>`;
      const zoomBtn = kind === 'image' || kind === 'video' ? button('zoomAsset', '放大') : '';
      return `<figure class="asset-item" data-path="${esc(p)}" data-kind="${kind}">${body}
        <figcaption><span title="${esc(p)}">${name}</span>${zoomBtn}${button('removeAsset', '×')}</figcaption></figure>`;
    }).join('');
  }
  function preview(r) {
    if (!model.validPath(r.video)) return '';
    return `<video controls muted preload="metadata" src="${media(r.video, data.revision)}"></video>
      <div class="flex">${button('zoom', '放大预览')}${button('clearVideo', '清除')}</div>`;
  }
  function shot(r, last) {
    const picked = selected.has(r.number);
    return `<tr data-number="${r.number}" class="${picked ? 'picked' : ''}">
      <td><label class="pick-wrap"><input type="checkbox" class="pick" data-pick="${r.number}" aria-label="勾选第 ${r.number} 行" ${picked ? 'checked' : ''}><strong>${String(r.number).padStart(2, '0')}</strong></label>
        <div class="moves">${button('up', '↑', r.number === 1)}${button('down', '↓', r.number === last)}
          ${button('insert', '＋行')}${button('split', '拆行')}${button('remove', '删除')}</div></td>
      <td>${area('timestamp', r.timestamp, '时间戳', '00:00–00:06')}<small class="flag"></small></td>
      <td>${area('content', r.content, '内容', '写下这一镜的口播…')}</td>
      <td>${area('description', r.description, '画面描述', '画面形态、[模板] TemplateId 与参数')}<div class="tpl-slot">${templatePreview(r)}</div></td>
      <td>${area('materials', r.materials, '需要什么素材', '需要准备的截图、录屏、音频…')}</td>
      <td class="asset-cell">${area('assets', r.assets, '素材路径', 'assets/screen.png（每行一个）')}${online ? `<div class="asset-bar">${button('uploadAsset', '＋ 添加素材')}<span class="drop-hint">支持拖入图片/视频</span></div>` : ''}<div class="asset-list">${assetPreviews(r)}</div></td>
      <td>${area('video', r.video, '视频路径', 'clips/01.mp4')}<div class="player">${preview(r)}</div></td>
      <td>${area('notes', r.notes, '备注', '待办')}</td></tr>`;
  }
  function drawTables() {
    const total = rows().length;
    $('#chapters').innerHTML = data.chapters.map((c, i) =>
      `<section data-index="${i}">
        <div class="chapter flex"><b>${String(i+1).padStart(2,'0')}</b>
          ${input('title', c.title, '章名')}${input('range', c.range, '章节时间范围')}
          <span class="grow"></span>${button('earlier','上移章', !i)}${button('later','下移章', i === data.chapters.length-1)}
          ${button('drop','删除空章', c.rows.length !== 0)}</div>
        <div class="scroll">\x3ctable class="storyboard-table">
          <thead><tr>${model.columns.map(x => '\x3cth scope="col">' + x + '</th>').join('')}</tr></thead>
          <tbody><tr>\x3ctd colspan="${model.columns.length}"><b class="opinion-label">${esc(chapterLabel(c))}</b>
          ${button('clearOpinion','清空意见内容（保留此行）')}
          ${area('opinion', c.opinion, '本章总体意见', '写下本章的节奏、结构或修改建议…')}</td></tr>
          ${c.rows.map(r => shot(r, total)).join('')}</tbody></table></div>
        ${button('append','＋ 添加分镜')}</section>`).join('');
    refresh();
    bindTemplatePreviews($('#chapters'));
    resizeAll();
  }
  function render() {
    main.innerHTML = `<header>
      <div class="flex"><b class="brand">NMC &nbsp; / &nbsp; 分镜表</b>
        <span id="status" role="status"></span><span class="grow"></span>
        ${button('export','导出 JSON')}${button('download','下载更新后的 HTML')}
        ${online || window.showOpenFilePicker ? button('save', online ? '保存修改' : '选择原文件保存') : ''}</div>
      ${input('title', data.title, '视频标题')}
      ${area('summary', data.summary, '全片说明', '全片说明')}
      <div class="flex meta"><label>全文风格：<select data-key="style">
        ${options([...new Set([data.style, ...styles])], data.style)}</select></label>
        <label>当前进度：<select data-key="stage">${model.stages.map((s,i) =>
          `<option value="${i+1}" ${data.stage === i+1 ? 'selected' : ''}>第 ${i+1} 步 · ${s}</option>`).join('')}</select></label>
        ${input('stageNote', data.stageNote, '进度括注')}</div>
      <div id="stats"></div><div id="notice" role="alert"></div><div id="drafts"></div>
    </header>
    <div class="tools flex">
      <input id="search" type="search" aria-label="全文搜索" placeholder="搜索全文…">
      <label><input type="checkbox" id="todo">仅看有备注/待办</label>
      <label><input type="checkbox" id="video">仅看有视频</label>
      <label><input type="checkbox" id="issues">仅看规则告警</label>
      ${button('reset','重置')}${button('merge','合并所选', true)}${button('clearPick','取消勾选', true)}<span class="grow"></span>${button('copy','复制审片意见给 AI')}
      ${button('new','＋ 新增章节')}
    </div>
    <div id="report"></div><p id="empty" hidden>没有匹配的分镜，可重置筛选或新增章节。</p>
    <div id="chapters"></div>
    <dialog><div class="flex"><b id="caption"></b><span class="grow"></span>
      ${button('prev','↑ 上一镜')}${button('next','↓ 下一镜')}
      <select id="speed" aria-label="播放速度"><option>0.5×</option><option selected>1.0×</option><option>1.5×</option></select>
      ${button('close','关闭 Esc')}</div><video controls muted></video><img class="lightbox-img" hidden alt=""></dialog>`;
    drawTables();
    listDrafts();
  }

  function resize(el) {
    el.style.height = 'auto';
    el.style.height = el.scrollHeight + 3 + 'px';
  }
  function resizeAll() {
    main.querySelectorAll('textarea').forEach(el => { if (el.offsetWidth) resize(el); });
  }
  function status() {
    $('#status').textContent = (online ? '本地服务' : '离线') + ' · revision ' + data.revision +
      ' · ' + (saving ? '保存中…' : dirty ? '有未保存修改' : '已保存');
    $('#status').classList.toggle('dirty', dirty);
  }
  function notice(message) { $('#notice').textContent = message; }
  function changed() {
    dirty = true;
    try { localStorage.setItem(draftKey, JSON.stringify(data)); }
    catch { notice('本地草稿不可用，请及时保存或下载。'); }
    status();
  }
  function refresh() {
    const all = rows();
    const { errors, warnings, duration } = model.validate(data, styles);
    const issues = [...errors, ...warnings];
    status();
    $('#stats').textContent = [data.chapters.length + ' 章', all.length + ' 镜', model.clock(duration),
      all.filter(r => r.notes.trim()).length + ' 条备注',
      data.chapters.filter(c => c.opinion.trim()).length + ' 条总体意见'].join('　 /　 ');
    $('#report').innerHTML = issues.length
      ? `<details open><summary>${errors.length} 个错误 · ${warnings.length} 个提醒</summary>${issues.map(item =>
        '<div>' + (item.rows.length ? '第 ' + item.rows.join('、') + ' 行 · ' : '') + esc(item.message) + '</div>').join('')}</details>`
      : '✓ 当前无规则告警';
    const filters = {
      query: $('#search').value, todo: $('#todo').checked,
      video: $('#video').checked, issues: $('#issues').checked,
    };
    for (const section of main.querySelectorAll('section')) {
      const c = data.chapters[section.dataset.index];
      section.querySelector('.opinion-label').textContent = chapterLabel(c);
      const { showHeader, showRow } = model.filterChapter(c, filters);
      let visible = showHeader;
      for (const tr of section.querySelectorAll('[data-number]')) {
        const r = all[tr.dataset.number - 1];
        const flags = issues.filter(item => item.rows.includes(r.number));
        tr.classList.toggle('warn', flags.length > 0);
        tr.querySelector('.flag').textContent = flags.map(item => item.message).join(' · ');
        tr.hidden = !showRow(r, flags.length > 0) && !tr.contains(document.activeElement);
        if (!tr.hidden) visible = true;
      }
      section.hidden = !visible && !section.contains(document.activeElement);
    }
    $('#empty').hidden = !!$('#chapters section:not([hidden])');
    syncSelection();
  }
  function syncSelection() {
    const valid = new Set(rows().map(r => r.number));
    for (const n of [...selected]) if (!valid.has(n)) selected.delete(n);
    const mergeBtn = $('[data-action=merge]');
    const clearBtn = $('[data-action=clearPick]');
    if (mergeBtn) {
      mergeBtn.disabled = selected.size < 2;
      mergeBtn.textContent = selected.size ? '合并所选 (' + selected.size + ')' : '合并所选';
    }
    if (clearBtn) clearBtn.disabled = selected.size === 0;
    for (const tr of main.querySelectorAll('tr[data-number]')) {
      const n = Number(tr.dataset.number);
      const on = selected.has(n);
      tr.classList.toggle('picked', on);
      const box = tr.querySelector('.pick');
      if (box) box.checked = on;
    }
  }
  function reset() {
    $('#search').value = '';
    for (const check of main.querySelectorAll('.tools [type=checkbox]')) check.checked = false;
  }
  function context(target) {
    const section = target.closest('section');
    const index = Number(section?.dataset.index);
    const chapter = data.chapters[index];
    const tr = target.closest('[data-number]');
    const row = tr && chapter.rows.find(r => r.number === Number(tr.dataset.number));
    return { index, chapter, row, tr };
  }
  main.addEventListener('input', ({ target }) => {
    if (target.classList.contains('pick')) return;
    const key = target.dataset.key;
    if (!key) {
      if (target.id === 'speed') { $('dialog video').playbackRate = parseFloat(target.value); return; }
      refresh();
      resizeAll();
      return;
    }
    const { chapter, row, tr } = context(target);
    const obj = row || chapter || data;
    obj[key] = key === 'stage' ? Number(target.value) : target.value;
    if (key === 'description') {
      const slot = tr.querySelector('.tpl-slot');
      slot.innerHTML = templatePreview(row);
      bindTemplatePreviews(slot);
    }
    if (key === 'assets') tr.querySelector('.asset-list').innerHTML = assetPreviews(row);
    if (key === 'video') tr.querySelector('.player').innerHTML = preview(row);
    if (target.tagName === 'TEXTAREA') resize(target);
    changed();
    refresh();
  });

  function review() {
    const lines = ['# ' + data.title, '全文风格：' + data.style, '当前进度：' + model.stageLabel(data)];
    for (const c of data.chapters) {
      const tasks = [];
      const clean = s => s.trim().replace(/\n/g, '\n  ');
      if (c.opinion.trim()) tasks.push('- [ ] 本章总体意见：' + clean(c.opinion));
      for (const r of c.rows) if (r.notes.trim()) tasks.push('- [ ] 第 ' + r.number + ' 行：' + clean(r.notes));
      if (tasks.length) lines.push('', '## ' + c.title + ' ' + c.range, ...tasks);
    }
    return lines.join('\n');
  }
  async function copy() {
    try { await navigator.clipboard.writeText(review()); }
    catch {
      const text = document.createElement('textarea');
      text.value = review();
      document.body.append(text);
      text.select();
      const ok = document.execCommand('copy');
      text.remove();
      if (!ok) return window.prompt('请手动复制审片意见', review());
    }
    const btn = $('[data-action=copy]');
    btn.textContent = '✓ 已复制';
    setTimeout(() => { btn.textContent = '复制审片意见给 AI'; }, 1500);
  }
  function download(name, content, type) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([content], { type }));
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  }
  function snapshot() {
    return { ...data, revision: data.revision + 1, updatedAt: new Date().toISOString() };
  }
  const html = next => view.source(next, $('style').textContent, $('#editor').textContent);
  function listDrafts() {
    const box = $('#drafts');
    box.replaceChildren();
    try {
      for (const key of Object.keys(localStorage)) {
        if (!key.startsWith(draftPrefix) || key === draftKey) continue;
        let draft;
        try { draft = model.parse(localStorage.getItem(key)); }
        catch {
          notice('已跳过无法读取的草稿，其他草稿仍可使用。');
          continue;
        }
        const line = document.createElement('div');
        const same = draft.revision === data.revision && draft.updatedAt === data.updatedAt;
        line.innerHTML = `草稿 · ${esc(draft.title)} · revision ${draft.revision}
          ${same ? button('restore','恢复草稿') : '版本已变化，请导出比对'}
          ${button('draftJson','下载草稿 JSON')}${button('discard','丢弃草稿')}`;
        line.dataset.draft = key;
        box.append(line);
      }
    } catch { notice('无法读取浏览器草稿，请及时保存。'); }
  }
  async function save() {
    if (saving || !dirty) return;
    saving = true;
    main.inert = true;
    status();
    try {
      if (online) {
        const response = await fetch('/api/save', { method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ data, expectedRevision: data.revision }) });
        const result = await response.json();
        if (!response.ok) throw Error(result.error);
        data = result;
      } else {
        if (!fileHandle) [fileHandle] = await window.showOpenFilePicker({
          types: [{ description: '分镜表', accept: { 'text/html': ['.html'] } }] });
        const raw = await (await fileHandle.getFile()).text();
        const disk = new DOMParser().parseFromString(raw, 'text/html').querySelector('#storyboard-data');
        const original = disk && model.parse(disk.textContent);
        if (!original || original.projectId !== data.projectId || original.revision !== data.revision ||
            original.updatedAt !== data.updatedAt) {
          fileHandle = undefined;
          throw Error('所选文件或版本已变化');
        }
        const next = snapshot();
        const writable = await fileHandle.createWritable();
        await writable.write(html(next));
        await writable.close();
        data = next;
      }
      dirty = false;
      try { localStorage.removeItem(draftKey); } catch {}
      notice('');
      drawTables();
      listDrafts();
    } catch (e) {
      if (e.name !== 'AbortError') {
        const message = e.message + '。当前修改仍在，请先导出 JSON，再刷新合并。';
        notice(message);
        alert(message);
      }
    } finally {
      saving = false;
      main.inert = false;
      status();
    }
  }

  let active, dialogMode = 'clip';
  function openDialog() {
    const dialog = $('dialog');
    if (!dialog.open) {
      for (const v of main.querySelectorAll('video')) v.pause();
      dialog.showModal();
    }
    const player = $('dialog video');
    const img = $('dialog .lightbox-img');
    player.onerror = null;
    dialog.onclose = () => {
      player.onerror = null;
      player.pause(); player.removeAttribute('src'); player.load();
      img.hidden = true; img.removeAttribute('src');
    };
    return { dialog, player, img };
  }
  function zoom(number, direction = 0) {
    const clips = rows().filter(r => model.validPath(r.video));
    const i = clips.findIndex(r => r.number === number) + direction;
    const r = clips[i];
    if (!r) return;
    active = r.number;
    dialogMode = 'clip';
    const { player, img } = openDialog();
    $('#caption').textContent = '第 ' + active + ' 镜 · ' + r.timestamp;
    $('[data-action=prev]').hidden = $('[data-action=next]').hidden = $('#speed').hidden = false;
    $('[data-action=prev]').disabled = i === 0;
    $('[data-action=next]').disabled = i === clips.length - 1;
    img.hidden = true;
    player.hidden = false;
    player.src = media(r.video, data.revision);
    player.playbackRate = parseFloat($('#speed').value);
    player.play().catch(() => {});
  }
  function zoomMedia({ kind, src, caption, fallbackImg }) {
    dialogMode = 'single';
    const { player, img } = openDialog();
    $('#caption').textContent = caption;
    $('[data-action=prev]').hidden = $('[data-action=next]').hidden = true;
    if (kind === 'image') {
      $('#speed').hidden = true;
      player.hidden = true;
      img.hidden = false;
      img.src = src;
    } else {
      $('#speed').hidden = false;
      img.hidden = true;
      player.hidden = false;
      player.onerror = fallbackImg ? () => {
        player.hidden = true;
        $('#speed').hidden = true;
        img.hidden = false;
        img.src = fallbackImg;
      } : null;
      player.src = src;
      player.playbackRate = parseFloat($('#speed').value);
      player.play().catch(() => {});
    }
  }
  function setRowAssets(row, tr, paths) {
    row.assets = paths.join('\n');
    const ta = tr.querySelector('[data-key=assets]');
    ta.value = row.assets;
    resize(ta);
    tr.querySelector('.asset-list').innerHTML = assetPreviews(row);
    changed();
    refresh();
  }
  async function uploadFiles(files, row, tr) {
    if (!online || !files?.length) return;
    const added = [];
    for (const file of files) {
      try {
        const response = await fetch('/api/upload?name=' + encodeURIComponent(file.name), {
          method: 'POST', headers: { 'Content-Type': 'application/octet-stream' }, body: file,
        });
        const result = await response.json();
        if (!response.ok) { notice('上传失败：' + result.error); continue; }
        added.push(result.path);
      } catch {
        notice('上传失败：无法连接本地服务。');
        break;
      }
    }
    if (!added.length) return;
    setRowAssets(row, tr, [...new Set([...model.assetList(row.assets), ...added])]);
    notice('已添加 ' + added.length + ' 个素材到 assets/，记得点「保存修改」。');
  }
  main.addEventListener('dragover', e => {
    const cell = e.target.closest('.asset-cell');
    if (!online || !cell) return;
    e.preventDefault();
    cell.classList.add('dropping');
  });
  main.addEventListener('dragleave', e => {
    const cell = e.target.closest('.asset-cell');
    if (cell && !cell.contains(e.relatedTarget)) cell.classList.remove('dropping');
  });
  main.addEventListener('drop', e => {
    const cell = e.target.closest('.asset-cell');
    if (!online || !cell) return;
    e.preventDefault();
    cell.classList.remove('dropping');
    const { row, tr } = context(cell);
    if (row) uploadFiles(e.dataTransfer.files, row, tr);
  });
  window.addEventListener('keydown', e => {
    if ($('dialog').open) {
      if (dialogMode === 'clip' && ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key) && e.target.id !== 'speed') {
        e.preventDefault();
        zoom(active, ['ArrowUp', 'ArrowLeft'].includes(e.key) ? -1 : 1);
      }
    } else if ((e.ctrlKey || e.metaKey) && e.key === 's') {
      e.preventDefault();
      (online || window.showOpenFilePicker ? $('[data-action=save]') : $('[data-action=download]')).click();
    }
  });
  main.addEventListener('click', (e) => {
    const { target } = e;
    if (target.classList.contains('pick')) {
      const num = Number(target.dataset.pick);
      if (e.shiftKey && lastPicked !== null) {
        const [lo, hi] = [Math.min(lastPicked, num), Math.max(lastPicked, num)];
        for (let k = lo; k <= hi; k++) target.checked ? selected.add(k) : selected.delete(k);
      } else {
        target.checked ? selected.add(num) : selected.delete(num);
      }
      lastPicked = num;
      syncSelection();
      return;
    }
    const action = target.dataset.action;
    if (!action) return;
    const { index, chapter, row, tr } = context(target);
    const list = chapter?.rows;
    const i = list?.indexOf(row);
    const draft = target.parentElement.dataset.draft;
    switch (action) {
      case 'save': return save();
      case 'copy': return copy();
      case 'zoom': return zoom(row.number);
      case 'zoomTemplate': {
        const card = target.closest('.tpl-card');
        const id = card?.dataset.tpl;
        const tpl = templates.find(t => t.id === id);
        if (!tpl) return;
        const video = card.querySelector('video');
        const poster = card.querySelector('.tpl-poster');
        if (!video.hidden) {
          zoomMedia({ kind: 'video', src: tplUrl(tpl.id, 'mp4'), fallbackImg: tplUrl(tpl.id, 'jpg'), caption: '模板预览 · ' + tpl.zhName + ' (' + tpl.id + ')' });
        } else if (!poster.hidden) {
          zoomMedia({ kind: 'image', src: tplUrl(tpl.id, 'jpg'), caption: '模板预览 · ' + tpl.zhName + ' (' + tpl.id + ')' });
        }
        return;
      }
      case 'zoomAsset': {
        const item = target.closest('.asset-item');
        if (!item) return;
        const p = item.dataset.path;
        zoomMedia({ kind: item.dataset.kind, src: media(p, data.revision), caption: '第 ' + row.number + ' 镜素材 · ' + p });
        return;
      }
      case 'removeAsset': {
        const item = target.closest('.asset-item');
        if (!item) return;
        setRowAssets(row, tr, model.assetList(row.assets).filter(p => p !== item.dataset.path));
        return;
      }
      case 'uploadAsset': {
        const picker = document.createElement('input');
        picker.type = 'file';
        picker.multiple = true;
        picker.accept = 'image/*,video/*,audio/*';
        picker.onchange = () => uploadFiles(picker.files, row, tr);
        picker.click();
        return;
      }
      case 'prev': return zoom(active, -1);
      case 'next': return zoom(active, 1);
      case 'close': return $('dialog').close();
      case 'export': return download('storyboard.json', JSON.stringify(data, null, 2), 'application/json');
      case 'download':
        download('storyboard.html', html(snapshot()), 'text/html');
        notice('已下载独立副本。原文件未变，请把副本放在原媒体目录旁打开。');
        return;
      case 'draftJson': return download('draft.json', localStorage.getItem(draft), 'application/json');
      case 'discard':
        if (confirm('确认丢弃这一份草稿？')) { localStorage.removeItem(draft); listDrafts(); }
        return;
      case 'restore': {
        const saved = model.parse(localStorage.getItem(draft));
        if (saved.revision !== data.revision || saved.updatedAt !== data.updatedAt ||
            (dirty && !confirm('使用草稿替换当前未保存的编辑？'))) return;
        data = saved;
        render();
        changed();
        return;
      }
      case 'reset': reset(); refresh(); resizeAll(); return;
      case 'clearPick': selected.clear(); lastPicked = null; syncSelection(); return;
      case 'merge': {
        const nums = [...selected].sort((a, b) => a - b);
        if (nums.length < 2) return;
        const all = rows();
        const targets = nums.map(n => all[n - 1]).filter(Boolean);
        const host = data.chapters.find(c => c.rows.includes(targets[0]));
        if (!host || targets.some(r => !host.rows.includes(r))) {
          notice('只能合并同一章节内连续的分镜（不可跨章合并）。');
          return;
        }
        const indices = targets.map(r => host.rows.indexOf(r)).sort((a, b) => a - b);
        if (indices.some((idx, k) => k > 0 && idx !== indices[k - 1] + 1)) {
          notice('只能合并同一章节内连续的分镜，请重新勾选（支持按住 Shift 连选）。');
          return;
        }
        const ordered = indices.map(idx => host.rows[idx]);
        const { row: merged, videoConflict, timestampCleared } = model.mergeRows(ordered);
        host.rows.splice(indices[0], indices.length, merged);
        selected.clear();
        lastPicked = null;
        const tips = ['已将 ' + nums.length + ' 行合并为 1 行'];
        if (videoConflict) tips.push('原多行含不同视频，已清空视频路径');
        if (timestampCleared) tips.push('时间戳不连续，已清空待重新对齐');
        notice(tips.join('；') + '。');
        break;
      }
      case 'new': data.chapters.push({ title: '新章节', range: '', opinion: '', rows: [] }); break;
      case 'earlier': case 'later':
        data.chapters.splice(index + (action === 'later' ? 1 : -1), 0, ...data.chapters.splice(index, 1));
        break;
      case 'drop':
        if (list.length || !confirm('删除空章节及本章意见？')) return;
        data.chapters.splice(index, 1);
        break;
      case 'clearOpinion': chapter.opinion = ''; break;
      case 'clearVideo': row.video = ''; break;
      case 'append': list.push(model.row()); break;
      case 'insert': list.splice(i + 1, 0, model.row()); break;
      case 'remove':
        if (!confirm('删除第 ' + row.number + ' 行及其备注？')) return;
        list.splice(i, 1);
        break;
      case 'split': {
        const cursor = tr.querySelector('[data-key=content]').selectionStart;
        const at = model.splitPoint(row.content, cursor);
        if (at === null) {
          notice('请先在「内容」中点击拆分位置，或确认内容包含多个句子后再拆行。');
          return;
        }
        list.splice(i+1, 0, model.row({ content: row.content.slice(at) }));
        row.content = row.content.slice(0, at);
        row.timestamp = '';
        delete row.direction;
        break;
      }
      case 'up': case 'down': {
        const other = rows()[row.number - 1 + (action === 'up' ? -1 : 1)];
        const dest = data.chapters.find(c => c.rows.includes(other)).rows;
        const j = dest.indexOf(other);
        list[i] = other;
        dest[j] = row;
        break;
      }
      default: return;
    }
    model.renumber(data);
    selected.clear();
    lastPicked = null;
    changed();
    reset();
    drawTables();
    if (action === 'new') $('section:last-child [data-key=title]').select();
  });
  window.addEventListener('beforeunload', e => {
    if (dirty) { e.preventDefault(); e.returnValue = ''; }
  });
  window.addEventListener('resize', resizeAll);
  render();
}
