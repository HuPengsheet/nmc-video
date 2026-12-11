import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';

const chromePath = process.env.CHROME_PATH ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const outputPath = 'out/public/media/2026-w50-github-weekly/web';
const outputDir = fileURLToPath(new URL(`../../${outputPath}/`, import.meta.url));
const viewport = { width: 1440, height: 1000, deviceScaleFactor: 2, mobile: false };
const idleMilliseconds = 2300;

const pages = [
  { name: 'trending-weekly', url: 'https://github.com/trending?since=weekly', kind: 'trending' },
  { name: 'repo-orca', url: 'https://github.com/stablyai/orca', kind: 'repository' },
  { name: 'repo-strata', url: 'https://github.com/Niko1221/Strata', kind: 'repository' },
  { name: 'repo-design-md', url: 'https://github.com/VoltAgent/awesome-design-md', kind: 'repository' },
  { name: 'repo-openui', url: 'https://github.com/thesysdev/openui', kind: 'repository' },
  { name: 'repo-archify', url: 'https://github.com/tt-a1i/archify', kind: 'repository' },
  { name: 'site-orca', url: 'https://orca.dev' },
  { name: 'site-getdesign', url: 'https://getdesign.md' },
  // The homepage lists designs in rows. Its Website catalog contains the visual cards.
  { name: 'site-getdesign-gallery', url: 'https://getdesign.md/design-md', scroll: 420 },
  { name: 'site-getdesign-anthropic', url: 'https://getdesign.md/anthropic/design-md' },
  {
    name: 'site-getdesign-claude',
    url: 'https://getdesign.md/claude/design-md',
    fallback: { name: 'site-getdesign-deepseek', url: 'https://getdesign.md/deepseek/design-md' },
  },
  { name: 'site-openui', url: 'https://www.openui.com' },
  { name: 'site-archify-gallery', url: 'https://archify.si/gallery.html', scroll: 760 },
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

function inspectPage(kind) {
  const text = document.body?.innerText.trim() ?? '';
  const title = document.title.trim();
  const headings = [...document.querySelectorAll('h1, h2, h3')];
  const headingText = headings.slice(0, 5).map((heading) => heading.innerText.trim());
  const accessPage = /^(?:just a moment|attention required|access denied|request blocked|security check|verify (?:you are|that you are)|sign in to github|log in to continue)/i;
  if (accessPage.test(title) || accessPage.test(headingText[0] ?? '') ||
      /verify (?:you are|that you are|that you're) (?:a )?human|checking your browser before accessing|enable javascript and cookies to continue/i.test(text.slice(0, 1500)) ||
      document.querySelector('#challenge-form, #cf-challenge-running, #challenge-running') ||
      /^\/(?:login|signin|sign-in|captcha|challenge)(?:[/]|$)/i.test(location.pathname)) {
    return { problem: 'Access challenge or login page' };
  }

  if (/^(?:404|403|500|502|503)\b|^page not found\b|^this site can.t be reached/i.test(title) ||
      /^(?:404|page not found|this page could not be found)$/i.test(headingText[0] ?? '')) {
    return { problem: 'Error or missing page', missing: /^404\b|not found/i.test(`${title} ${headingText[0]}`) };
  }

  if (kind === 'repository') {
    const visible = (element) => element && element.getBoundingClientRect().bottom > 0 &&
      element.getBoundingClientRect().bottom < innerHeight;
    const about = headings.find((heading) => heading.textContent.trim() === 'About' && visible(heading));
    const sidebar = about?.parentElement?.parentElement;
    const sidebarStars = sidebar?.querySelector('.octicon-star');
    const sidebarForks = sidebar?.querySelector('.octicon-repo-forked');
    const fileRow = document.querySelector('table[aria-labelledby="folders-and-files"] tbody tr, [aria-label="Files"] [role="row"]');
    return { ready: Boolean(about && visible(sidebarStars) && visible(sidebarForks) && visible(fileRow)), title };
  }

  if (kind === 'trending') {
    const rows = [...document.querySelectorAll('article.Box-row')].slice(0, 3);
    return { ready: headingText.includes('Trending') && rows.length === 3 &&
      rows.every((row) => /stars this week/.test(row.innerText)), title };
  }

  return { ready: text.length > 100, title };
}

function hideCookieBanners() {
  const reject = [...document.querySelectorAll('button, [role="button"]')].find((button) =>
    button.getClientRects().length > 0 &&
    /^(?:reject non-essential|reject all cookies|decline optional cookies)$/i.test(button.textContent.trim()));
  if (reject) reject.click();

  const selectors = [
    '#onetrust-banner-sdk', '#onetrust-pc-sdk', '.onetrust-pc-dark-filter',
    '#CybotCookiebotDialog', '#CybotCookiebotDialogBodyUnderlay', '#cookie-law-info-bar',
    '#cookie-banner', '[data-testid="cookie-banner"]', '[aria-label="Cookie banner"]',
    '#usercentrics-root', 'cookie-consent-banner',
  ];
  for (const banner of document.querySelectorAll(selectors.join(', '))) {
    banner.style.setProperty('display', 'none', 'important');
  }
}

function scrollPage(top) {
  let container = document.elementFromPoint(innerWidth * 0.7, innerHeight * 0.5);
  while (container && container !== document.documentElement) {
    if (container.scrollHeight > container.clientHeight && /auto|scroll/.test(getComputedStyle(container).overflowY)) {
      container.scrollTo({ top, behavior: 'instant' });
      return container.scrollTop;
    }
    container = container.parentElement;
  }
  window.scrollTo({ top, behavior: 'instant' });
  return window.scrollY;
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
      state = await evaluate(`({ ...(${inspectPage})(${JSON.stringify(page.kind ?? null)}),
        domReady: document.readyState !== 'loading', complete: document.readyState === 'complete',
        fontsReady: document.fonts.status === 'loaded',
        imagesReady: [...document.images].every((image) => {
          const box = image.getBoundingClientRect();
          return image.complete || image.loading === 'lazy' || !image.currentSrc ||
            !box.width || !box.height || box.bottom <= 0 || box.top >= innerHeight;
        }), url: location.href })`);
      if (state.problem) return { reason: state.problem, missing: state.missing };
      if (state.ready && state.domReady && !prepared && Date.now() - lastActivity >= idleMilliseconds) {
        await evaluate(`(${hideCookieBanners})()`);
        if (page.scroll) {
          scrollY = await evaluate(`(${scrollPage})(${page.scroll})`);
          if (scrollY === 0) return { reason: 'The visible page content could not be scrolled' };
        }
        prepared = true;
        lastActivity = Date.now();
      }
      // One open connection can belong to telemetry or an image below the fold.
      ready = prepared && state.ready && state.domReady && state.fontsReady && (state.complete || state.imagesReady) &&
        requests.size <= 1 && Date.now() - lastActivity >= idleMilliseconds;
      finalUrl = state.url;
      if (!ready) await delay(200);
    } while (!ready && Date.now() < deadline);
    if (!ready) {
      return { reason: `Page did not reach capture readiness (${state?.title || 'no title'}, content ready: ${Boolean(state?.ready)}, visible images ready: ${Boolean(state?.imagesReady)}, outstanding requests: ${requests.size})` };
    }

    await evaluate(`(${hideCookieBanners})()`);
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
      ...(page.scroll ? { scrollY } : {}),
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
      return capturePage(endpoint, page.fallback);
    }
    if (result.reason) return { name: page.name, url: page.url, reason: result.reason };
    return result;
  } catch (error) {
    return { name: page.name, url: page.url, reason: error.message };
  }
}

await mkdir(outputDir, { recursive: true });
const profile = await mkdtemp(join(tmpdir(), 'capture-web-screens-'));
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
  const refreshedNames = new Set(selectedPages.flatMap(({ name, fallback }) => fallback ? [name, fallback.name] : [name]));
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
