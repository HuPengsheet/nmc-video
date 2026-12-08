const path = require('path');
const fs = require('fs');
const { execFileSync } = require('child_process');
const { buildSync } = require('esbuild');
const { bundle } = require('@remotion/bundler');
const { renderFrames, selectComposition, openBrowser } = require('@remotion/renderer');

const PROJECT_ROOT = path.resolve(__dirname, '..');
const OUT_ROOT = path.join(PROJECT_ROOT, 'out', 'preview');
const VIDEOS_DIR = path.join(OUT_ROOT, 'videos');
const POSTERS_DIR = path.join(OUT_ROOT, 'posters');
const FORCE = process.argv.includes('--force');

function readTemplates(workDir) {
  const registryFile = path.join(workDir, 'registry.cjs');
  buildSync({
    entryPoints: [path.join(PROJECT_ROOT, 'src', 'registry.ts')],
    outfile: registryFile,
    bundle: true,
    platform: 'node',
    packages: 'external',
  });
  const { TEMPLATE_REGISTRY } = require(registryFile);
  return TEMPLATE_REGISTRY.map(({ manifest, schema }) => {
    const { id, zhName, desc, carrier, relation, requires, arity, tempo, legacyFolder, layer } = manifest;
    const [cat, catName] = legacyFolder.split('-', 2);
    const inputProps = layer.alpha && schema.shape.previewBackdrop
      ? { previewBackdrop: true, ...(schema.shape.showSafeGuides && { showSafeGuides: true }) }
      : undefined;
    return { id, zh: zhName, desc, cat, catName, carrier, relation, requires, arity, tempo, inputProps };
  }).sort((a, b) => a.cat.localeCompare(b.cat));
}

async function renderTemplate({ tpl, comp, browser, serveUrl, workDir, mp4Path, posterPath }) {
  const seqDir = path.join(workDir, tpl.id);
  const tempVideo = path.join(workDir, tpl.id + '.mp4');
  await renderFrames({
    composition: comp,
    serveUrl,
    inputProps: tpl.inputProps,
    outputDir: seqDir,
    imageFormat: 'jpeg',
    jpegQuality: 86,
    scale: 2 / 3,
    concurrency: 6,
    puppeteerInstance: browser,
    onFrameUpdate: () => {},
    onStart: () => {},
  });

  const files = fs.readdirSync(seqDir).filter((file) => file.endsWith('.jpeg')).sort();
  if (files.length !== comp.durationInFrames) {
    throw new Error(tpl.id + ': wrong number of rendered frames (' + files.length + ')');
  }

  execFileSync('ffmpeg', [
    '-y', '-loglevel', 'error',
    '-framerate', String(comp.fps),
    '-pattern_type', 'glob',
    '-i', path.join(seqDir, '*.jpeg'),
    '-c:v', 'libx264',
    '-pix_fmt', 'yuv420p',
    '-crf', '21',
    '-preset', 'fast',
    '-movflags', '+faststart',
    tempVideo,
  ]);

  // Overlay elements animate out, so use an in-view frame for their covers.
  const posterIdx = tpl.inputProps?.previewBackdrop ? Math.floor(files.length * 0.5) : Math.max(0, files.length - 8);
  fs.copyFileSync(path.join(seqDir, files[posterIdx]), posterPath);
  fs.renameSync(tempVideo, mp4Path);
  fs.rmSync(seqDir, { recursive: true });
}

(async () => {
  const tStart = Date.now();
  fs.mkdirSync(VIDEOS_DIR, { recursive: true });
  fs.mkdirSync(POSTERS_DIR, { recursive: true });
  const workDir = fs.mkdtempSync(path.join(OUT_ROOT, '.build-'));
  const metadata = [];
  let browser;

  try {
    const templates = readTemplates(workDir);
    const serveUrl = await bundle({
      entryPoint: path.join(PROJECT_ROOT, 'src', 'index.ts'),
      outDir: path.join(workDir, 'bundle'),
    });
    console.log('Bundled', templates.length, 'registered templates in', ((Date.now() - tStart) / 1000).toFixed(1), 's');
    browser = await openBrowser('chrome');

    for (const [index, tpl] of templates.entries()) {
      const t0 = Date.now();
      const comp = await selectComposition({
        serveUrl,
        id: tpl.id,
        inputProps: tpl.inputProps,
        puppeteerInstance: browser,
      });
      const mp4Path = path.join(VIDEOS_DIR, tpl.id + '.mp4');
      const posterPath = path.join(POSTERS_DIR, tpl.id + '.jpg');
      const cached = !FORCE && [mp4Path, posterPath].every((file) => fs.statSync(file, { throwIfNoEntry: false })?.size > 0);
      if (!cached) {
        await renderTemplate({ tpl, comp, browser, serveUrl, workDir, mp4Path, posterPath });
      }
      const sizeKb = (fs.statSync(mp4Path).size / 1024).toFixed(0);
      const status = cached ? 'cached' : ((Date.now() - t0) / 1000).toFixed(1) + 's';
      console.log('[' + (index + 1) + '/' + templates.length + '] ' + tpl.id + ' (' + comp.durationInFrames + 'f) → ' + sizeKb + ' KiB · ' + status);
      metadata.push({
        ...tpl,
        frames: comp.durationInFrames,
        fps: comp.fps,
        durationSec: (comp.durationInFrames / comp.fps).toFixed(2),
        video: 'videos/' + tpl.id + '.mp4',
        poster: 'posters/' + tpl.id + '.jpg',
      });
    }

    const indexPath = path.join(OUT_ROOT, 'index.html');
    fs.writeFileSync(indexPath, buildHtml(metadata), 'utf8');
    console.log('Preview page →', indexPath, '· total:', ((Date.now() - tStart) / 1000).toFixed(1), 's');
  } finally {
    try {
      await browser?.close({ silent: true });
    } finally {
      fs.rmSync(workDir, { recursive: true, force: true });
    }
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

function buildHtml(items) {
  const dataJson = JSON.stringify(items).replace(/</g, '\\u003c');
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>nmc-motion · ${items.length} 套无限画布动效预览</title>
<style>
  :root {
    --canvas: #EBECEF;
    --ink: #1A1F2E;
    --accent: #F14627;
    --paper: #FFFFFF;
    --ink-60: rgba(26, 31, 46, 0.6);
    --ink-15: rgba(26, 31, 46, 0.14);
    --ink-08: rgba(26, 31, 46, 0.08);
  }
  * { box-sizing: border-box; }
  html, body {
    margin: 0;
    padding: 0;
    background-color: var(--canvas);
    background-image: radial-gradient(circle, rgba(26, 31, 46, 0.14) 1px, transparent 1px);
    background-size: 32px 32px;
    color: var(--ink);
    font-family: 'Inter Variable', 'Inter', 'Noto Sans CJK SC', 'PingFang SC', 'Microsoft YaHei', system-ui, sans-serif;
    -webkit-font-smoothing: antialiased;
  }
  .topbar {
    position: sticky;
    top: 0;
    z-index: 20;
    background: rgba(235, 236, 239, 0.92);
    backdrop-filter: blur(10px);
    border-bottom: 1px solid var(--ink-15);
  }
  .topbar-inner {
    max-width: 1480px;
    margin: 0 auto;
    padding: 20px 28px;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 14px;
  }
  .brand {
    display: flex;
    align-items: baseline;
    gap: 12px;
  }
  .brand h1 {
    margin: 0;
    font-size: 22px;
    font-weight: 800;
    letter-spacing: -0.03em;
  }
  .brand .count {
    font-size: 13px;
    font-weight: 800;
    color: var(--ink-60);
    letter-spacing: -0.02em;
  }
  .controls {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
  }
  .filters {
    flex-basis: 100%;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
  }
  .tabs {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
  button, input, select {
    font-family: inherit;
    border: 1px solid var(--ink-15);
    border-radius: 7px;
    background: var(--paper);
    color: var(--ink);
    padding: 8px 13px;
    font-size: 13px;
    font-weight: 700;
  }
  button, select { cursor: pointer; }
  :focus-visible { outline: 2px solid var(--accent); outline-offset: 3px; }
  .fields { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
  .fields input { width: 240px; max-width: 100%; }
  .visually-hidden {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  button:hover {
    border-color: var(--ink);
  }
  button.active {
    background: var(--ink);
    color: var(--paper);
    border-color: var(--ink);
  }
  button.accent-btn {
    background: var(--accent);
    color: var(--paper);
    border-color: var(--accent);
  }
  button.accent-btn:hover {
    opacity: 0.9;
  }
  main {
    max-width: 1480px;
    margin: 0 auto;
    padding: 28px 28px 64px;
  }
  .cat-block {
    margin-bottom: 42px;
  }
  .cat-header {
    display: flex;
    align-items: baseline;
    gap: 12px;
    margin-bottom: 16px;
    padding-bottom: 10px;
    border-bottom: 2px solid var(--ink);
  }
  .cat-title {
    margin: 0;
    font-size: 20px;
    font-weight: 800;
    letter-spacing: -0.02em;
  }
  .grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 20px;
  }
  @media (max-width: 1120px) {
    .grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
  @media (max-width: 680px) {
    .grid { grid-template-columns: 1fr; }
    .topbar { position: static; }
  }
  .card {
    background: var(--paper);
    border: 1px solid var(--ink-15);
    border-radius: 12px;
    overflow: hidden;
    display: flex;
    flex-direction: column;
  }
  .card:hover {
    border-color: var(--ink);
  }
  .stage {
    position: relative;
    aspect-ratio: 16 / 9;
    width: 100%;
    border: 0;
    border-radius: 0;
    padding: 0;
    background: var(--canvas);
    overflow: hidden;
  }
  .stage video {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }
  .stage:focus-visible { outline-offset: -3px; }
  .play-badge {
    position: absolute;
    left: 12px;
    top: 12px;
    background: rgba(26, 31, 46, 0.82);
    color: var(--paper);
    font-size: 11px;
    font-weight: 700;
    padding: 3px 8px;
    letter-spacing: 0.02em;
    pointer-events: none;
    transition: opacity 0.18s;
  }
  .card.playing .play-badge {
    background: var(--accent);
  }
  .progress-track {
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    height: 3px;
    background: var(--ink-15);
  }
  .progress-fill {
    display: block;
    height: 100%;
    width: 0%;
    background: var(--accent);
  }
  .meta {
    flex: 1;
    padding: 16px;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  .meta-top {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 8px;
  }
  .meta-top h3 {
    margin: 0;
    font-size: 16px;
    font-weight: 800;
    letter-spacing: -0.02em;
  }
  .meta-top code {
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 11px;
    color: var(--ink-60);
  }
  .meta-desc {
    font-size: 13px;
    line-height: 1.55;
    color: var(--ink-60);
  }
  .metadata {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px 12px;
    margin: 0;
    padding: 10px 0;
    border-top: 1px solid var(--ink-08);
    border-bottom: 1px solid var(--ink-08);
    font-size: 12px;
  }
  .metadata dt { color: var(--ink-60); margin-bottom: 3px; }
  .metadata dd { margin: 0; overflow-wrap: anywhere; }
  .meta-bottom {
    margin-top: auto;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }
  .timing {
    font-size: 11px;
    font-weight: 700;
    color: var(--ink-60);
    font-variant-numeric: tabular-nums;
  }
  .card-actions {
    display: flex;
    gap: 6px;
  }
  .card-actions button {
    padding: 4px 9px;
    font-size: 11px;
  }
  .empty { margin: 4rem auto; text-align: center; color: var(--ink-60); }

  /* Lightbox */
  .modal {
    position: fixed;
    inset: 0;
    z-index: 50;
    background: rgba(26, 31, 46, 0.9);
    display: none;
    align-items: center;
    justify-content: center;
    padding: 24px;
  }
  .modal.open { display: flex; }
  .modal-box {
    width: min(1240px, 100%);
    max-height: calc(100dvh - 48px);
    overflow: auto;
    background: var(--paper);
    border: 2px solid var(--ink);
    display: flex;
    flex-direction: column;
  }
  .modal-head {
    padding: 14px 20px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 12px;
    border-bottom: 1px solid var(--ink-15);
  }
  .modal-head-left {
    display: flex;
    align-items: baseline;
    gap: 12px;
    flex-wrap: wrap;
  }
  .modal-head h2 {
    margin: 0;
    font-size: 18px;
    font-weight: 800;
  }
  .modal-head code {
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 12px;
    color: var(--accent);
    font-weight: 700;
  }
  .modal-video-wrap {
    background: var(--canvas);
    aspect-ratio: 16 / 9;
    position: relative;
    width: min(100%, calc((100dvh - 192px) * 16 / 9));
    align-self: center;
  }
  .modal-video-wrap video {
    width: 100%;
    height: 100%;
    display: block;
    background: var(--canvas);
  }
  .modal-foot {
    padding: 12px 20px;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    border-top: 1px solid var(--ink-15);
    font-size: 12px;
    color: var(--ink-60);
  }
  .cmd {
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    background: var(--canvas);
    color: var(--ink);
    padding: 4px 10px;
    border: 1px solid var(--ink-15);
    user-select: all;
  }
</style>
</head>
<body>
  <header class="topbar">
    <div class="topbar-inner">
      <div class="brand">
        <h1>nmc-motion 模板预览</h1>
        <span class="count" id="resultCount" role="status"></span>
      </div>
      <div class="controls">
        <button id="playAllBtn" class="accent-btn">全部播放</button>
        <button id="speedBtn" title="切换播放速度">1.0×</button>
      </div>
      <div class="filters">
        <div class="tabs" id="catTabs" role="group" aria-label="按分类筛选"></div>
        <div class="fields">
          <label class="visually-hidden" for="carrierFilter">承载形态</label>
          <select id="carrierFilter"><option value="all">全部承载形态</option></select>
          <label class="visually-hidden" for="search">搜索模板</label>
          <input type="search" id="search" placeholder="搜索名称、ID 或关键词" autocomplete="off" />
        </div>
      </div>
    </div>
  </header>

  <main id="app"></main>

  <div class="modal" id="modal" role="dialog" aria-modal="true" aria-labelledby="mTitle">
    <div class="modal-box">
      <div class="modal-head">
        <div class="modal-head-left">
          <h2 id="mTitle"></h2>
          <code id="mId"></code>
          <span id="mDesc" style="font-size:12px;color:var(--ink-60)"></span>
        </div>
        <div style="display:flex;gap:6px;">
          <button id="mPrev">← 上一个</button>
          <button id="mNext">下一个 →</button>
          <button id="mClose">关闭 Esc</button>
        </div>
      </div>
      <div class="modal-video-wrap">
        <video id="mVideo" controls muted loop playsinline></video>
      </div>
      <div class="modal-foot">
        <span id="mTiming"></span>
        <span class="cmd" id="mCmd"></span>
      </div>
    </div>
  </div>

<script>
  const ITEMS = ${dataJson};
  const SPEEDS = [1.0, 1.5, 0.5];
  const CARRIERS = {
    C1_fullscreen: '全屏讲解板', C2_overlay: '叠加图层', C3_pip: '画中画',
    C4_footage: '实拍素材', C5_device: '装置',
  };
  let speedIdx = 0;
  let activeCat = 'all';
  let playAll = false;
  let modalIdx = -1;
  let visible = ITEMS;
  let previousFocus;

  const app = document.getElementById('app');
  const modal = document.getElementById('modal');
  const mVideo = document.getElementById('mVideo');
  const catTabs = document.getElementById('catTabs');
  const carrierFilter = document.getElementById('carrierFilter');
  const search = document.getElementById('search');
  const categories = new Map(ITEMS.map(({ cat, catName }) => [cat, catName]));
  const escape = (value) => String(value).replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[char]);

  for (const [cat, label] of [['all', '全部分类'], ...categories]) {
    const button = document.createElement('button');
    button.dataset.cat = cat;
    button.textContent = label;
    button.classList.toggle('active', cat === activeCat);
    button.setAttribute('aria-pressed', String(cat === activeCat));
    catTabs.append(button);
  }
  for (const carrier of [...new Set(ITEMS.map((item) => item.carrier))].sort()) {
    carrierFilter.append(new Option((CARRIERS[carrier] || carrier) + ' · ' + carrier.split('_')[0], carrier));
  }

  function render() {
    const terms = search.value.toLowerCase().trim().split(/\\s+/).filter(Boolean);
    visible = ITEMS.filter((item) => {
      if (activeCat !== 'all' && item.cat !== activeCat) return false;
      if (carrierFilter.value !== 'all' && item.carrier !== carrierFilter.value) return false;
      const searchable = [item.id, item.zh, item.desc, item.catName, item.relation, item.carrier, CARRIERS[item.carrier], ...item.requires].join(' ').toLowerCase();
      return terms.every((term) => searchable.includes(term));
    });
    document.getElementById('resultCount').textContent = visible.length + ' / ' + ITEMS.length + ' 个模板';
    const cats = [...categories].filter(([cat]) => visible.some((item) => item.cat === cat));
    app.innerHTML = cats.map(([cat, catName]) => {
      const groupItems = visible.filter((x) => x.cat === cat);
      return \`
        <section class="cat-block">
          <div class="cat-header">
            <h2 class="cat-title">\${escape(catName)}</h2>
          </div>
          <div class="grid">
            \${groupItems.map((item) => {
              const idx = visible.indexOf(item);
              return \`
                <article class="card" data-id="\${escape(item.id)}">
                  <button type="button" class="stage" data-open="\${idx}" aria-label="放大预览 \${escape(item.zh)}">
                    <video
                      src="\${escape(item.video)}"
                      poster="\${escape(item.poster)}"
                      muted
                      loop
                      playsinline
                      preload="metadata"
                    ></video>
                    <span class="play-badge">悬停预览 · 点击放大</span>
                    <span class="progress-track"><span class="progress-fill"></span></span>
                  </button>
                  <div class="meta">
                    <div class="meta-top">
                      <h3>\${escape(item.zh)}</h3>
                      <code>\${escape(item.id)}</code>
                    </div>
                    <div class="meta-desc">\${escape(item.desc)}</div>
                    <dl class="metadata">
                      <div><dt>关系 · relation</dt><dd><code>\${escape(item.relation)}</code></dd></div>
                      <div><dt>承载 · carrier</dt><dd><code>\${escape(item.carrier)}</code></dd></div>
                      <div><dt>所需数据 · requires</dt><dd><code>\${escape(item.requires.join(', ') || '无')}</code></dd></div>
                      <div><dt>条目数 · arity</dt><dd>\${item.arity.min}–\${item.arity.max}</dd></div>
                    </dl>
                    <div class="meta-bottom">
                      <span class="timing">\${item.durationSec} 秒 · \${item.frames} 帧</span>
                      <div class="card-actions">
                        <button type="button" data-toggle>播放</button>
                      </div>
                    </div>
                  </div>
                </article>\`;
            }).join('')}
          </div>
        </section>\`;
    }).join('') || '<p class="empty">没有符合条件的模板。试试其他关键词，或清除筛选。</p>';

    bindCards();
    if (playAll) setAllPlayback(true);
  }

  function bindCards() {
    document.querySelectorAll('.card').forEach((card) => {
      const video = card.querySelector('video');
      const fill = card.querySelector('.progress-fill');
      const badge = card.querySelector('.play-badge');
      const toggleBtn = card.querySelector('[data-toggle]');
      const stage = card.querySelector('.stage');
      let hoverPlaying = false;
      video.playbackRate = SPEEDS[speedIdx];

      video.addEventListener('timeupdate', () => {
        if (video.duration) {
          fill.style.width = ((video.currentTime / video.duration) * 100) + '%';
        }
      });
      video.addEventListener('play', () => {
        card.classList.add('playing');
        badge.textContent = '播放中 · 点击放大';
        toggleBtn.textContent = '暂停';
      });
      video.addEventListener('pause', () => {
        card.classList.remove('playing');
        badge.textContent = '悬停预览 · 点击放大';
        toggleBtn.textContent = '播放';
      });
      video.addEventListener('error', () => {
        badge.textContent = '视频加载失败';
        toggleBtn.disabled = true;
      });

      stage.addEventListener('mouseenter', () => {
        hoverPlaying = !playAll && video.paused;
        if (hoverPlaying) video.play().catch(() => {});
      });
      stage.addEventListener('mouseleave', () => {
        if (hoverPlaying && !playAll) video.pause();
        hoverPlaying = false;
      });

      toggleBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (video.paused) video.play().catch(() => {});
        else video.pause();
      });

      stage.addEventListener('click', () => openModal(Number(stage.dataset.open)));
    });
  }

  function setAllPlayback(on) {
    playAll = on;
    const btn = document.getElementById('playAllBtn');
    btn.textContent = on ? '全部暂停' : '全部播放';
    document.querySelectorAll('.card video').forEach((v) => {
      if (on) v.play().catch(() => {});
      else v.pause();
    });
  }

  function openModal(idx) {
    if (modalIdx === -1) {
      previousFocus = document.activeElement;
      app.querySelectorAll('video').forEach((video) => video.pause());
      app.inert = true;
      document.querySelector('.topbar').inert = true;
      modal.classList.add('open');
      document.getElementById('mClose').focus();
    }
    modalIdx = (idx + visible.length) % visible.length;
    const item = visible[modalIdx];
    document.getElementById('mTitle').textContent = item.zh;
    document.getElementById('mId').textContent = item.id;
    document.getElementById('mDesc').textContent = item.desc;
    document.getElementById('mTiming').textContent = \`\${item.catName} · \${item.durationSec} 秒 · \${item.frames} 帧 / \${item.fps} fps\`;
    document.getElementById('mCmd').textContent = \`./scripts/render-mp4.sh \${item.id} out/\${item.id}.mp4\`;
    mVideo.src = item.video;
    mVideo.poster = item.poster;
    mVideo.playbackRate = SPEEDS[speedIdx];
    mVideo.play().catch(() => {});
  }

  function closeModal() {
    modal.classList.remove('open');
    mVideo.pause();
    mVideo.removeAttribute('src');
    mVideo.load();
    modalIdx = -1;
    app.inert = false;
    document.querySelector('.topbar').inert = false;
    previousFocus?.focus();
    if (playAll) setAllPlayback(true);
  }

  catTabs.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-cat]');
    if (!btn) return;
    activeCat = btn.dataset.cat;
    catTabs.querySelectorAll('button').forEach((button) => {
      button.classList.toggle('active', button === btn);
      button.setAttribute('aria-pressed', String(button === btn));
    });
    render();
  });
  carrierFilter.addEventListener('change', render);
  search.addEventListener('input', render);

  document.getElementById('playAllBtn').addEventListener('click', () => setAllPlayback(!playAll));
  document.getElementById('speedBtn').addEventListener('click', () => {
    speedIdx = (speedIdx + 1) % SPEEDS.length;
    const rate = SPEEDS[speedIdx];
    document.getElementById('speedBtn').textContent = rate.toFixed(1) + '×';
    document.querySelectorAll('video').forEach((v) => { v.playbackRate = rate; });
  });

  document.getElementById('mPrev').addEventListener('click', () => openModal(modalIdx - 1));
  document.getElementById('mNext').addEventListener('click', () => openModal(modalIdx + 1));
  document.getElementById('mClose').addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
  window.addEventListener('keydown', (e) => {
    if (modalIdx === -1) return;
    if (e.key === 'Escape') closeModal();
    else if (e.target !== mVideo && e.key === 'ArrowLeft') openModal(modalIdx - 1);
    else if (e.target !== mVideo && e.key === 'ArrowRight') openModal(modalIdx + 1);
  });

  render();
</script>
</body>
</html>`;
}
