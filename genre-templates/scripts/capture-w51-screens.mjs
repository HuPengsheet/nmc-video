import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';

const chromePath = process.env.CHROME_PATH ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const outputPath = 'out/public/media/2026-w51-github-weekly/web';
const outputDir = fileURLToPath(new URL(`../../${outputPath}/`, import.meta.url));
const viewport = { width: 1440, height: 1000, deviceScaleFactor: 2, mobile: false };
const idleMilliseconds = 2300;

const pages = [
  { name: 'trending-weekly', url: 'https://github.com/trending?since=weekly', kind: 'trending' },
  { name: 'repo-unsloth', url: 'https://github.com/unslothai/unsloth', kind: 'repository' },
  { name: 'repo-sellbird', url: 'https://github.com/ethanplusai/sellbird', kind: 'repository' },
  { name: 'repo-langbot', url: 'https://github.com/langbot-app/LangBot', kind: 'repository' },
  { name: 'repo-fframes', url: 'https://github.com/dmtrKovalenko/fframes', kind: 'repository' },
  { name: 'site-unsloth', url: 'https://unsloth.ai', content: 'unsloth' },
  {
    name: 'site-unsloth-desktop', url: 'https://unsloth.ai/docs/desktop', content: 'unsloth desktop',
    fallback: { url: 'https://unsloth.ai/download', content: 'download unsloth' },
  },
  {
    name: 'site-unsloth-benchmarks', url: 'https://unsloth.ai/docs/basics/unsloth-benchmarks',
    content: 'unsloth benchmarks', kind: 'benchmark',
  },
  { name: 'site-sellbird', url: 'https://sellbird.ai', content: 'sellbird' },
  { name: 'site-langbot', url: 'https://langbot.app', content: 'langbot' },
  { name: 'site-langbot-market', url: 'https://space.langbot.app/market', content: 'langbot', kind: 'market' },
  { name: 'site-fframes', url: 'https://fframes.studio/', content: 'fframes' },
];

// Pass screenshot names without .png to refresh just those entries.
const requested = new Set(process.argv.slice(2));
const selectedPages = pages.filter(({ name }) => requested.size === 0 || requested.has(name));
if (requested.size && selectedPages.length !== requested.size) {
  throw new Error(`Unknown screenshot name. Available names: ${pages.map(({ name }) => name).join(', ')}`);
}

async function openCdp(url, onEvent) {
  const socket = new WebSocket(url);
  await once(socket, 'open');
  let lastId = 0;
  const pending = new Map();

  socket.addEventListener('message', ({ data }) => {
    const message = JSON.parse(data);
    if (message.method) {
      onEvent(message.method, message.params);
      return;
    }
    pending.get(message.id)?.(message.error && new Error(message.error.message), message.result);
  });
  socket.addEventListener('close', () => {
    for (const finish of pending.values()) finish(new Error('Chrome connection closed'));
  });

  return {
    send(method, params = {}) {
      const id = ++lastId;
      return new Promise((resolve, reject) => {
        const timer = setTimeout(() => pending.get(id)?.(new Error(`${method} timed out`)), 15_000);
        pending.set(id, (error, result) => {
          clearTimeout(timer);
          pending.delete(id);
          if (error) reject(error);
          else resolve(result);
        });
        socket.send(JSON.stringify({ id, method, params }));
      });
    },
    close: () => socket.close(),
  };
}

function inspectPage({ kind, url, content }) {
  const text = document.body?.innerText.trim() ?? '';
  const title = document.title.trim();
  const headings = [...document.querySelectorAll('h1, h2, h3')];
  const headingText = headings.slice(0, 5).map((heading) => heading.innerText.trim());
  const accessPage = /^(?:just a moment|attention required|access denied|request blocked|security check|verify (?:you are|that you are)|sign in to github|log in to continue|authentication required|unauthorized|please log in|请先登录)/i;
  if (accessPage.test(title) || accessPage.test(headingText[0] ?? '') ||
      /verify (?:you are|that you are|that you're) (?:a )?human|checking your browser before accessing|enable javascript and cookies to continue/i.test(text.slice(0, 1500)) ||
      document.querySelector('#challenge-form, #cf-challenge-running, #challenge-running') ||
      /(?:^|\/)(?:login|signin|sign-in|captcha|challenge)(?:\/|$)/i.test(location.pathname)) {
    return { problem: 'Access challenge or login page' };
  }

  if (/^(?:404|403|500|502|503)\b|^page not found\b|^this site can.t be reached/i.test(title) ||
      /^(?:404|page not found|this page could not be found)$/i.test(headingText[0] ?? '') ||
      /^(?:404\s+)?(?:this page could not be found|page not found)\.?$/i.test(text)) {
    return { problem: 'Error or missing page', missing: /^404\b|not found/i.test(`${title} ${headingText[0]}`) };
  }

  if (kind === 'repository') {
    const visible = (element) => {
      const box = element?.getBoundingClientRect();
      return box && box.width > 0 && box.height > 0 && box.top >= 0 && box.bottom <= innerHeight &&
        box.left >= 0 && box.right <= innerWidth;
    };
    const repoPath = new URL(url).pathname.toLowerCase();
    const repoName = [...document.querySelectorAll('a')].find((link) =>
      link.pathname.toLowerCase() === repoPath && link.textContent.trim().toLowerCase() === repoPath.split('/').at(-1) && visible(link));
    const about = headings.find((heading) => heading.textContent.trim() === 'About' && visible(heading));
    const sidebar = about?.closest('.BorderGrid-cell') ?? about?.parentElement?.parentElement;
    const starIcon = sidebar?.querySelector('.octicon-star');
    const sidebarStars = starIcon?.closest('a') ?? starIcon?.parentElement;
    const sidebarForks = sidebar?.querySelector('.octicon-repo-forked')?.closest('a');
    const topics = [...(sidebar?.querySelectorAll('a[href^="/topics/"]') ?? [])];
    const fileRow = document.querySelector('table[aria-labelledby="folders-and-files"] tbody tr, [aria-label="Files"] [role="row"]');
    const ready = Boolean(repoName && about && visible(sidebarStars) && visible(sidebarForks) &&
      visible(fileRow) && topics.every(visible));
    if (!ready) return { ready, title };

    // Round outwards to the PNG pixel boundaries before converting to percentages.
    const box = sidebarStars.getBoundingClientRect();
    const scale = devicePixelRatio;
    const left = Math.floor(box.left * scale);
    const top = Math.floor(box.top * scale);
    const percent = (pixels, size) => Number((pixels * 100 / (size * scale)).toFixed(6));
    return {
      ready, title, starsLabel: sidebarStars.innerText.replace(/\s+/g, ' ').trim(),
      starsFocus: {
        left: percent(left, innerWidth),
        top: percent(top, innerHeight),
        width: percent(Math.ceil(box.right * scale) - left, innerWidth),
        height: percent(Math.ceil(box.bottom * scale) - top, innerHeight),
      },
    };
  }

  if (kind === 'trending') {
    const rows = [...document.querySelectorAll('article.Box-row')].slice(0, 3);
    return { ready: headingText.includes('Trending') && rows.length === 3 &&
      rows.every((row) => /stars this week/.test(row.innerText)), title };
  }

  const loginTitle = headingText.some((heading) => /^(?:sign in|log in|login|登录|登入)$/i.test(heading));
  if (loginTitle && document.querySelector('input[type="password"]')) {
    return { problem: 'Access challenge or login page' };
  }
  const parked = /domain (?:is )?for sale|buy this domain|this domain has expired/i.test(`${title} ${text.slice(0, 1000)}`);
  if (parked) return { problem: 'Domain parking page' };

  const brand = `${title} ${text}`.toLowerCase().includes(content);
  if (kind === 'market') {
    const marketPath = /^\/market(?:\/|$)/i.test(location.pathname);
    const marketContent = /plugin|marketplace|插件|市场|市集/i.test(text);
    return { ready: brand && marketPath && marketContent && text.length > 100, title };
  }

  if (kind === 'benchmark') {
    const row = [...document.querySelectorAll('table tr, [role="row"]')].find((element) =>
      /2\s*[x×]\b/i.test(element.innerText) && /70\s*%/.test(element.innerText));
    return { ready: brand && Boolean(row), title, evidenceTop: row?.getBoundingClientRect().top };
  }

  return { ready: brand && text.length > 100, title };
}

function rejectOptionalCookies() {
  const reject = [...document.querySelectorAll('button, [role="button"]')].find((button) =>
    button.getClientRects().length > 0 &&
    /^(?:reject non-essential|reject all cookies|decline optional cookies|reject all|reject)$/i.test(button.textContent.trim()));
  if (!reject) return false;
  reject.click();
  return true;
}

async function capture(endpoint, page) {
  const metrics = { ...viewport, height: page.kind === 'repository' ? 1150 : viewport.height };
  const tabResponse = await fetch(`${endpoint}/json/new?about:blank`, { method: 'PUT' });
  if (!tabResponse.ok) throw new Error(`Could not open a Chrome tab (${tabResponse.status})`);
  const tab = await tabResponse.json();
  const requests = new Set();
  let lastActivity = Date.now();
  let mainResponse;
  let frameId;
  const cdp = await openCdp(tab.webSocketDebuggerUrl, (event, params) => {
    if (event === 'Network.requestWillBeSent' &&
        !['EventSource', 'WebSocket', 'Ping', 'Media'].includes(params.type)) {
      requests.add(params.requestId);
      lastActivity = Date.now();
    }
    if (event === 'Network.loadingFinished' || event === 'Network.loadingFailed' ||
        event === 'Network.eventSourceMessageReceived') {
      if (requests.delete(params.requestId)) lastActivity = Date.now();
    }
    if (event === 'Network.responseReceived' && params.type === 'Document' &&
        (!frameId || params.frameId === frameId)) mainResponse = params.response;
  });

  async function evaluate(expression) {
    const { result, exceptionDetails } = await cdp.send('Runtime.evaluate', {
      expression, returnByValue: true, awaitPromise: true,
    });
    if (exceptionDetails) throw new Error(result.description ?? exceptionDetails.text);
    return result.value;
  }

  try {
    await cdp.send('Network.enable');
    const { frameTree } = await cdp.send('Page.getFrameTree');
    frameId = frameTree.frame.id;
    await cdp.send('Emulation.setDeviceMetricsOverride', metrics);
    await cdp.send('Emulation.setEmulatedMedia', {
      features: [{ name: 'prefers-color-scheme', value: 'light' }],
    });
    const navigation = await cdp.send('Page.navigate', { url: page.url });
    if (navigation.errorText) throw new Error(navigation.errorText);
    frameId = navigation.frameId;

    const deadline = Date.now() + 30_000;
    let ready = false;
    let prepared = false;
    let scrollY;
    let finalUrl;
    let state;
    do {
      if (mainResponse?.status >= 400) {
        return { reason: `HTTP ${mainResponse.status}`, missing: mainResponse.status === 404 };
      }
      state = await evaluate(`({ ...(${inspectPage})(${JSON.stringify(page)}),
        domReady: document.readyState !== 'loading', complete: document.readyState === 'complete',
        fontsReady: document.fonts.status === 'loaded',
        imagesReady: [...document.images].every((image) => {
          const box = image.getBoundingClientRect();
          return image.complete || image.loading === 'lazy' || !image.currentSrc ||
            !box.width || !box.height || box.bottom <= 0 || box.top >= innerHeight;
        }), url: location.href })`);
      if (state.problem) return { reason: state.problem, missing: state.missing };
      if (state.ready && state.domReady && await evaluate(`(${rejectOptionalCookies})()`)) {
        lastActivity = Date.now();
      }
      if (state.ready && state.domReady && !prepared) {
        if (page.kind === 'benchmark' && state.evidenceTop > metrics.height * 0.82) {
          // Keep the opening heading when the benchmark table already fits.
          scrollY = await evaluate(`window.scrollBy({top: ${state.evidenceTop} - innerHeight * 0.58, behavior: 'instant'}); window.scrollY`);
        }
        prepared = true;
        lastActivity = Date.now();
      }
      ready = prepared && state.ready && state.domReady && state.fontsReady && state.imagesReady &&
        (Date.now() - lastActivity >= idleMilliseconds || (state.complete && Date.now() + 500 >= deadline));
      finalUrl = state.url;
      if (!ready) await delay(200);
    } while (!ready && Date.now() < deadline);
    if (!ready) {
      return { reason: `Page did not reach capture readiness (${state?.title || 'no title'}, content ready: ${Boolean(state?.ready)}, visible images ready: ${Boolean(state?.imagesReady)}, outstanding requests: ${requests.size})` };
    }

    const finalState = await evaluate(`(${inspectPage})(${JSON.stringify(page)})`);
    if (finalState.problem || !finalState.ready) return { reason: finalState.problem ?? 'Page content changed before capture' };
    const { data } = await cdp.send('Page.captureScreenshot', { format: 'png', fromSurface: true });
    const png = Buffer.from(data, 'base64');
    const width = png.readUInt32BE(16);
    const height = png.readUInt32BE(20);
    if (width !== metrics.width * metrics.deviceScaleFactor ||
        height !== metrics.height * metrics.deviceScaleFactor || png.length < 30_000) {
      throw new Error(`Unexpected PNG output (${width} × ${height}, ${png.length} bytes)`);
    }

    const file = `${page.name}.png`;
    await writeFile(join(outputDir, file), png);
    return {
      path: `${outputPath}/${file}`, width, height, bytes: png.length, url: page.url,
      ...(finalUrl !== page.url ? { finalUrl } : {}),
      ...(scrollY !== undefined ? { scrollY } : {}),
      ...(finalState.starsFocus ? { starsFocus: finalState.starsFocus, starsLabel: finalState.starsLabel } : {}),
    };
  } finally {
    cdp.close();
    await fetch(`${endpoint}/json/close/${tab.id}`).catch(() => {});
  }
}

async function capturePage(endpoint, page) {
  try {
    const result = await capture(endpoint, page);
    if (result.missing && page.fallback) {
      console.warn(`${page.name}: ${result.reason}; opening ${page.fallback.url}`);
      return capturePage(endpoint, { name: page.name, ...page.fallback });
    }
    if (result.reason) return { name: page.name, url: page.url, reason: result.reason };
    return result;
  } catch (error) {
    return { name: page.name, url: page.url, reason: error.message };
  }
}

await mkdir(outputDir, { recursive: true });
const profile = await mkdtemp(join(tmpdir(), 'capture-w51-screens-'));
const chrome = spawn(chromePath, [
  '--headless=new', '--no-first-run', '--no-default-browser-check',
  '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank',
], { stdio: 'ignore' });
let chromeError;
chrome.on('error', (error) => { chromeError = error; });

try {
  let port;
  for (let attempt = 0; attempt < 100 && !port; attempt++) {
    if (chromeError) throw chromeError;
    if (chrome.exitCode !== null) throw new Error(`Chrome exited with code ${chrome.exitCode}`);
    const activePort = await readFile(join(profile, 'DevToolsActivePort'), 'utf8').catch(() => '');
    port = activePort.split('\n')[0];
    if (!port) await delay(100);
  }
  if (!port) throw new Error('Chrome did not open its DevTools port');

  const endpoint = `http://127.0.0.1:${port}`;
  const results = Array(selectedPages.length);
  const queue = selectedPages.entries();
  await Promise.all(Array.from({ length: 3 }, async () => {
    for (const [index, page] of queue) {
      const result = await capturePage(endpoint, page);
      results[index] = result;
      if (result.reason) console.warn(`${result.name}: ${result.reason}`);
      else console.log(`${result.path}: ${result.width} × ${result.height}, ${result.bytes} bytes`);
    }
  }));

  const inventoryPath = join(outputDir, 'inventory.json');
  const oldInventory = requested.size
    ? JSON.parse(await readFile(inventoryPath, 'utf8').catch((error) => {
      if (error.code === 'ENOENT') return '{}';
      throw error;
    }))
    : {};
  const refreshedNames = new Set(selectedPages.map(({ name }) => name));
  const screenshots = results.filter((result) => result.path);
  const freshPaths = new Set(screenshots.map(({ path }) => path));
  for (const name of refreshedNames) {
    if (!freshPaths.has(`${outputPath}/${name}.png`)) await rm(join(outputDir, `${name}.png`), { force: true });
  }
  const inventory = {
    capturedAt: new Date().toISOString(),
    screenshots: [
      ...(oldInventory.screenshots ?? []).filter(({ path }) => !refreshedNames.has(path.split('/').at(-1).replace(/\.png$/, ''))),
      ...screenshots,
    ],
    skipped: [
      ...(oldInventory.skipped ?? []).filter(({ name }) => !refreshedNames.has(name)),
      ...results.filter((result) => result.reason),
    ],
  };
  await writeFile(inventoryPath, `${JSON.stringify(inventory, null, 2)}\n`);
  if (!screenshots.length) process.exitCode = 1;
} finally {
  if (chrome.pid && chrome.exitCode === null && chrome.signalCode === null) {
    const closed = once(chrome, 'close');
    chrome.kill();
    await closed;
  }
  await rm(profile, { recursive: true, force: true });
}
