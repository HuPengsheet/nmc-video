const path = require('path');
const fs = require('fs');
const { execFileSync } = require('child_process');
const { bundle } = require('@remotion/bundler');
const { renderFrames, selectComposition, openBrowser } = require('@remotion/renderer');

const TEMPLATES = [
  { cat: '01', catName: '概念与强调', id: 'ConceptIntro', zh: '概念介绍', desc: '厚白边核心立方徽章 + 微倾角图标特性卡弹开' },
  { cat: '01', catName: '概念与强调', id: 'KeywordEmphasis', zh: '关键词强调', desc: '逐字深蓝键帽阵列 + 实时声纹卡 + 橙红巨型贴纸爆弹' },
  { cat: '01', catName: '概念与强调', id: 'CoreThesis', zh: '核心观点', desc: '左侧微倾图标论据卡短连线汇入深蓝厚边主卡片' },

  { cat: '02', catName: '信息关系', id: 'Comparison', zh: '对比关系', desc: '左右微倾双实体对照卡 + 居中弹性 VS 橙红贴纸' },
  { cat: '02', catName: '信息关系', id: 'CauseEffect', zh: '因果关系', desc: '三张图标输入卡汇入闪电核心徽章，射出立体柱图结果卡' },
  { cat: '02', catName: '信息关系', id: 'Hierarchy', zh: '层级关系', desc: '皇冠顶层徽章曲线展开三张中层白卡与微倾子节点贴纸' },
  { cat: '02', catName: '信息关系', id: 'ParallelSeries', zh: '并列关系 · 贴纸甩镜', desc: '叠层贴纸开场 + 8 款手绘实体道具 + 特写甩镜推拉与队列总览' },
  { cat: '02', catName: '信息关系', id: 'ParallelFanDeck', zh: '并列关系 · 扇形手牌', desc: '深蓝手绘插画扑克扇形展开 + 橙红抽牌聚光灯逐张拉起' },
  { cat: '02', catName: '信息关系', id: 'ParallelBentoWall', zh: '并列关系 · 便当仪表墙', desc: 'Apple Keynote 风 2×2 棋盘便当格 + 动态仪表插画 + 2D 镜头巡游' },
  { cat: '02', catName: '信息关系', id: 'ParallelDialOrbit', zh: '并列关系 · 精密表盘', desc: '博朗工业风纯白刻度转盘 + 机械棘轮顺转 + 12 点正立聚焦徽章' },
  { cat: '02', catName: '信息关系', id: 'ParallelKeycapDock', zh: '并列关系 · 机械键帽台', desc: '立体挤出物理机械键帽 + 真实按压行程 + LED 灯带与悬浮贴纸气泡' },
  { cat: '02', catName: '信息关系', id: 'PartToWhole', zh: '部分与整体', desc: '四张散落微倾模块卡磁吸归正拼合进统一整体托盘' },

  { cat: '03', catName: '过程与变化', id: 'StepFlow', zh: '步骤流程', desc: '错落倾斜步骤徽章磁吸归队流水线 + 下方橙红动作贴纸' },
  { cat: '03', catName: '过程与变化', id: 'ConcurrentExecution', zh: '并发执行', desc: '深蓝厚边多轨声纹时间轴主机 + 实时红针扫过 + 完成贴纸' },
  { cat: '03', catName: '过程与变化', id: 'TimelineEvolution', zh: '时间演进', desc: '四张尺寸与图形逐级进化的实体年代卡 + 虚线跳跃弧' },
  { cat: '03', catName: '过程与变化', id: 'StateChange', zh: '状态变化', desc: '实体开关设备卡层叠翻转并扇形展开呈现三态跃迁' },
  { cat: '03', catName: '过程与变化', id: 'FeedbackLoop', zh: '循环反馈', desc: '纯白中心圆盘 + 四枚环绕图标徽章 + 连续橙红脉冲彗星' },
  { cat: '03', catName: '过程与变化', id: 'WorkloadHandover', zh: '痛点移交 AI', desc: '短素材卡带 + 三项手绘杂活砸落 + 耗时条膨胀 + 橙红 AI 控制台一键磁吸收编' },
  { cat: '03', catName: '过程与变化', id: 'MappedCutDemo', zh: '文稿映射与智能粗剪', desc: '语音文稿↔时间轴波形一一对应，AI 扫描标红删停顿语气词，多遍重录择优保留' },

  { cat: '04', catName: '数据与展示', id: 'ValueComparison', zh: '数值比较', desc: '左侧大数徽章 + 右侧微倾白底圆角柱图卡 + 橙红峰值贴纸' },
  { cat: '04', catName: '数据与展示', id: 'TrendChange', zh: '趋势变化', desc: '微倾纯白趋势画板 + 橙红面积曲线 + 弹跳数值贴纸气泡' },
  { cat: '04', catName: '数据与展示', id: 'ProportionBreakdown', zh: '比例构成', desc: '微倾纯白甜甜圈环图卡 + 右侧进度条占比卡片堆叠' },
  { cat: '04', catName: '数据与展示', id: 'ProductShowcase', zh: '产品演示', desc: '现代 SaaS 工作室界面窗口 + 弹性红框聚焦 + 四角功能贴纸' },
  { cat: '04', catName: '数据与展示', id: 'SpatialRelation', zh: '空间关系', desc: '三层柔和立体同心圆盘 + 中心雷达徽章 + 悬浮距离贴纸卡' },

  { cat: '05', catName: '叠加与装置 (Alpha)', id: 'OverlayKeywordCard', zh: '口播叠加字卡 (C2)', desc: '真透明底人像安全区叠加：高亮关键词卡 / 跳动大数 / 侧边清单，零遮挡人脸与字幕', inputProps: { previewBackdrop: true, showSafeGuides: true } },
  { cat: '05', catName: '叠加与装置 (Alpha)', id: 'ChapterTitleBand', zh: '章节与互动装置条 (C5)', desc: '真透明底结构装置：左上章节角标 / 左下标题条 / 右侧评论互动 CTA 卡片', inputProps: { previewBackdrop: true, showSafeGuides: true } },
];

const OUT_ROOT = path.resolve('out/preview');
const VIDEOS_DIR = path.join(OUT_ROOT, 'videos');
const POSTERS_DIR = path.join(OUT_ROOT, 'posters');
const TMP_ROOT = '/tmp/nmc_preview_frames';

fs.mkdirSync(VIDEOS_DIR, { recursive: true });
fs.mkdirSync(POSTERS_DIR, { recursive: true });

(async () => {
  const tStart = Date.now();
  const serveUrl = await bundle({ entryPoint: path.resolve('src/index.ts') });
  console.log('Bundled in', ((Date.now() - tStart) / 1000).toFixed(1), 's');

  const browser = await openBrowser('chrome');
  const metadata = [];

  const forceAll = process.argv.includes('--force');

  try {
    for (let i = 0; i < TEMPLATES.length; i++) {
      const tpl = TEMPLATES[i];
      const t0 = Date.now();
      const comp = await selectComposition({
        serveUrl,
        id: tpl.id,
        inputProps: tpl.inputProps || undefined,
        puppeteerInstance: browser,
      });
      const mp4Path = path.join(VIDEOS_DIR, `${tpl.id}.mp4`);
      const posterPath = path.join(POSTERS_DIR, `${tpl.id}.jpg`);

      if (!forceAll && fs.existsSync(mp4Path) && fs.existsSync(posterPath)) {
        const sizeKb = (fs.statSync(mp4Path).size / 1024).toFixed(0);
        console.log(`[${i + 1}/${TEMPLATES.length}] ${tpl.id} (${comp.durationInFrames}f) -> cached (${sizeKb} KB)`);
      } else {
        const seqDir = path.join(TMP_ROOT, tpl.id);
        fs.rmSync(seqDir, { recursive: true, force: true });
        fs.mkdirSync(seqDir, { recursive: true });

        await renderFrames({
          composition: comp,
          serveUrl,
          inputProps: tpl.inputProps || undefined,
          outputDir: seqDir,
          imageFormat: 'jpeg',
          jpegQuality: 86,
          scale: 2 / 3, // 1280x720 HD
          everyNthFrame: 1, // full 30fps butter-smooth
          concurrency: 6,
          puppeteerInstance: browser,
          onFrameUpdate: () => {},
          onStart: () => {},
        });

        const files = fs.readdirSync(seqDir).filter((f) => f.endsWith('.jpeg')).sort();
        // Pick settled midpoint/outro frame as crisp poster (overlay beats exit at the end!)
        const posterIdx = tpl.cat === '05' ? Math.floor(files.length * 0.5) : Math.max(0, files.length - 8);
        fs.copyFileSync(path.join(seqDir, files[posterIdx]), posterPath);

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
          mp4Path,
        ]);

        fs.rmSync(seqDir, { recursive: true, force: true });
        const sizeKb = (fs.statSync(mp4Path).size / 1024).toFixed(0);
        console.log(`[${i + 1}/${TEMPLATES.length}] ${tpl.id} (${comp.durationInFrames}f) -> ${sizeKb} KB in ${((Date.now() - t0) / 1000).toFixed(1)}s`);
      }
      metadata.push({
        ...tpl,
        frames: comp.durationInFrames,
        fps: comp.fps,
        durationSec: +(comp.durationInFrames / comp.fps).toFixed(1),
        video: `videos/${tpl.id}.mp4`,
        poster: `posters/${tpl.id}.jpg`,
      });
    }
  } finally {
    await browser.close({ silent: true });
    fs.rmSync(TMP_ROOT, { recursive: true, force: true });
  }

  const html = buildHtml(metadata);
  const indexPath = path.join(OUT_ROOT, 'index.html');
  fs.writeFileSync(indexPath, html, 'utf8');
  console.log('DONE! Preview page ->', indexPath, 'Total time:', ((Date.now() - tStart) / 1000).toFixed(1), 's');
})().catch((e) => {
  console.error(e);
  process.exit(1);
});

function buildHtml(items) {
  const dataJson = JSON.stringify(items);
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
    padding: 18px 28px;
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
    color: var(--accent);
    letter-spacing: -0.02em;
  }
  .controls {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
  }
  .tabs {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
  button {
    font-family: inherit;
    cursor: pointer;
    border: 1px solid var(--ink-15);
    background: var(--paper);
    color: var(--ink);
    padding: 7px 13px;
    font-size: 12px;
    font-weight: 700;
    transition: background 0.15s, color 0.15s, border-color 0.15s;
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
  .divider {
    width: 1px;
    height: 22px;
    background: var(--ink-15);
    margin: 0 4px;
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
  .cat-num {
    font-size: 15px;
    font-weight: 800;
    color: var(--accent);
    font-variant-numeric: tabular-nums;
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
  }
  .card {
    background: var(--paper);
    border: 1px solid var(--ink-15);
    display: flex;
    flex-direction: column;
    transition: border-color 0.15s;
  }
  .card:hover {
    border-color: var(--ink);
  }
  .stage {
    position: relative;
    aspect-ratio: 16 / 9;
    background: var(--canvas);
    overflow: hidden;
    cursor: pointer;
  }
  .stage video {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }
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
    height: 100%;
    width: 0%;
    background: var(--accent);
  }
  .meta {
    padding: 14px 16px;
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  .meta-top {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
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
    font-size: 12px;
    color: var(--ink-60);
  }
  .meta-bottom {
    margin-top: 4px;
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
    gap: 12px;
    border-bottom: 1px solid var(--ink-15);
  }
  .modal-head-left {
    display: flex;
    align-items: baseline;
    gap: 12px;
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
        <h1>nmc-motion</h1>
        <span class="count">${items.length} TEMPLATES · 1280×720 · 30FPS</span>
      </div>
      <div class="controls">
        <div class="tabs" id="catTabs">
          <button class="active" data-cat="all">全部 ${items.length}</button>
          <button data-cat="01">01 概念与强调</button>
          <button data-cat="02">02 信息关系</button>
          <button data-cat="03">03 过程与变化</button>
          <button data-cat="04">04 数据与展示</button>
          <button data-cat="05">05 叠加与装置 (Alpha)</button>
        </div>
        <div class="divider"></div>
        <button id="playAllBtn" class="accent-btn">全部播放</button>
        <button id="speedBtn">1.0×</button>
      </div>
    </div>
  </header>

  <main id="app"></main>

  <div class="modal" id="modal">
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
        <video id="mVideo" controls autoplay loop playsinline></video>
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
  let speedIdx = 0;
  let activeCat = 'all';
  let playAll = false;
  let modalIdx = -1;

  const app = document.getElementById('app');
  const modal = document.getElementById('modal');
  const mVideo = document.getElementById('mVideo');

  function render() {
    const visible = activeCat === 'all' ? ITEMS : ITEMS.filter((x) => x.cat === activeCat);
    const cats = [...new Map(visible.map((x) => [x.cat, x.catName])).entries()];
    app.innerHTML = cats.map(([cat, catName]) => {
      const groupItems = visible.filter((x) => x.cat === cat);
      return \`
        <section class="cat-block">
          <div class="cat-header">
            <span class="cat-num">\${cat}</span>
            <h2 class="cat-title">\${catName}</h2>
          </div>
          <div class="grid">
            \${groupItems.map((item) => {
              const globalIdx = ITEMS.findIndex((x) => x.id === item.id);
              return \`
                <article class="card" data-idx="\${globalIdx}">
                  <div class="stage" data-open="\${globalIdx}">
                    <video
                      src="\${item.video}"
                      poster="\${item.poster}"
                      muted
                      loop
                      playsinline
                      preload="metadata"
                    ></video>
                    <span class="play-badge">悬停播放 · 点击全屏</span>
                    <div class="progress-track"><div class="progress-fill"></div></div>
                  </div>
                  <div class="meta">
                    <div class="meta-top">
                      <h3>\${item.zh}</h3>
                      <code>\${item.id}</code>
                    </div>
                    <div class="meta-desc">\${item.desc}</div>
                    <div class="meta-bottom">
                      <span class="timing">\${item.durationSec}s · \${item.frames}f</span>
                      <div class="card-actions">
                        <button type="button" data-toggle="\${globalIdx}">播放</button>
                        <button type="button" data-open="\${globalIdx}">大图</button>
                      </div>
                    </div>
                  </div>
                </article>\`;
            }).join('')}
          </div>
        </section>\`;
    }).join('');

    bindCards();
    if (playAll) setAllPlayback(true);
  }

  function bindCards() {
    document.querySelectorAll('.card').forEach((card) => {
      const video = card.querySelector('video');
      const fill = card.querySelector('.progress-fill');
      const badge = card.querySelector('.play-badge');
      const toggleBtn = card.querySelector('[data-toggle]');
      video.playbackRate = SPEEDS[speedIdx];

      video.addEventListener('timeupdate', () => {
        if (video.duration) {
          fill.style.width = ((video.currentTime / video.duration) * 100) + '%';
        }
      });
      video.addEventListener('play', () => {
        card.classList.add('playing');
        badge.textContent = '播放中 · 点击全屏';
        toggleBtn.textContent = '暂停';
      });
      video.addEventListener('pause', () => {
        card.classList.remove('playing');
        badge.textContent = '悬停播放 · 点击全屏';
        toggleBtn.textContent = '播放';
      });

      card.addEventListener('mouseenter', () => {
        if (!playAll) video.play().catch(() => {});
      });
      card.addEventListener('mouseleave', () => {
        if (!playAll) {
          video.pause();
        }
      });

      toggleBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (video.paused) video.play().catch(() => {});
        else video.pause();
      });

      card.querySelectorAll('[data-open]').forEach((el) => {
        el.addEventListener('click', () => openModal(Number(el.dataset.open)));
      });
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
    modalIdx = (idx + ITEMS.length) % ITEMS.length;
    const item = ITEMS[modalIdx];
    document.getElementById('mTitle').textContent = item.zh;
    document.getElementById('mId').textContent = item.id;
    document.getElementById('mDesc').textContent = item.desc;
    document.getElementById('mTiming').textContent = \`\${item.cat} \${item.catName} · \${item.durationSec}s (\${item.frames} 帧 @ \${item.fps}fps)\`;
    document.getElementById('mCmd').textContent = \`./scripts/render-mp4.sh \${item.id} out/\${item.id}.mp4\`;
    mVideo.src = item.video;
    mVideo.poster = item.poster;
    mVideo.playbackRate = SPEEDS[speedIdx];
    modal.classList.add('open');
    mVideo.play().catch(() => {});
  }

  function closeModal() {
    modal.classList.remove('open');
    mVideo.pause();
    mVideo.removeAttribute('src');
    mVideo.load();
    modalIdx = -1;
  }

  document.getElementById('catTabs').addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-cat]');
    if (!btn) return;
    activeCat = btn.dataset.cat;
    document.querySelectorAll('#catTabs button').forEach((b) => b.classList.toggle('active', b === btn));
    render();
  });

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
    else if (e.key === 'ArrowLeft') openModal(modalIdx - 1);
    else if (e.key === 'ArrowRight') openModal(modalIdx + 1);
    else if (e.key === ' ') {
      e.preventDefault();
      if (mVideo.paused) mVideo.play(); else mVideo.pause();
    }
  });

  render();
</script>
</body>
</html>`;
}
