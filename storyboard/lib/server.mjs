import { createServer } from 'node:http';
import { createReadStream, createWriteStream, existsSync, mkdirSync, realpathSync, rmSync, statSync } from 'node:fs';
import { basename, dirname, extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { pipeline } from 'node:stream/promises';
import { readStoryboard, writeStoryboard } from './io.mjs';
import { renderStoryboardHtml } from './html.mjs';
import { model } from './schema.mjs';

const motionPreviewRoot = fileURLToPath(new URL('../../nmc-motion/out/preview', import.meta.url));
const mime = {
  '.mp4': 'video/mp4', '.m4v': 'video/mp4', '.webm': 'video/webm', '.mov': 'video/quicktime',
  '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.m4a': 'audio/mp4', '.ogg': 'audio/ogg',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp',
  '.gif': 'image/gif', '.vtt': 'text/vtt',
};

function json(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(body));
}

async function stream(req, res, file, type) {
  const stat = statSync(file);
  if (!stat.isFile()) return json(res, 404, { error: '资源不存在' });
  const { size } = stat;
  let start = 0, end = size - 1;
  res.setHeader('Accept-Ranges', 'bytes');
  const range = req.headers.range;
  if (range) {
    const m = /^bytes=(\d*)-(\d*)$/.exec(range);
    if (m?.[1]) {
      start = Number(m[1]);
      if (m[2]) end = Math.min(end, Number(m[2]));
    } else if (m?.[2]) start = Math.max(0, size - Number(m[2]));
    if (!m || !(m[1] || m[2]) || start > end) {
      res.writeHead(416, { 'Content-Range': 'bytes */' + size });
      return res.end();
    }
    res.setHeader('Content-Range', `bytes ${start}-${end}/${size}`);
  }
  res.writeHead(range ? 206 : 200, { 'Content-Type': type, 'Content-Length': end - start + 1 });
  if (req.method === 'HEAD' || !size) return res.end();
  await pipeline(createReadStream(file, { start, end }), res);
}

function sameOrigin(req) {
  return !req.headers.origin || req.headers.origin === 'http://' + req.headers.host;
}

function safeAssetName(rawName) {
  const clean = basename(String(rawName || '')).replace(/[\\/:*?"<>|\x00-\x1f]/g, '_').trim();
  const ext = extname(clean).toLowerCase();
  if (!clean || !ext || !mime[ext] || ext === '.vtt') return null;
  const stem = clean.slice(0, -ext.length).replace(/^\.+/, '').trim() || 'asset';
  return { stem, ext };
}

function uniqueAssetPath(assetsDir, stem, ext) {
  let name = stem + ext;
  let i = 1;
  while (existsSync(join(assetsDir, name))) {
    name = `${stem}-${i++}${ext}`;
  }
  return name;
}

export function createStoryboardServer(filePath) {
  const file = realpathSync(filePath);
  const root = dirname(file);
  readStoryboard(file);
  return createServer(async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
    try {
      const url = new URL(req.url, 'http://' + (req.headers.host || '127.0.0.1'));
      const path = decodeURIComponent(url.pathname);
      if (req.method === 'POST' && path === '/api/save') {
        if (!sameOrigin(req)) return json(res, 403, { error: '请从本地分镜表页面保存' });
        if (req.headers['content-type']?.split(';')[0] !== 'application/json') {
          return json(res, 415, { error: '需要 application/json' });
        }
        const chunks = [];
        let size = 0;
        for await (const chunk of req) {
          size += chunk.length;
          if (size > 16 * 1024 * 1024) return json(res, 413, { error: '分镜表过大' });
          chunks.push(chunk);
        }
        const { data, expectedRevision } = JSON.parse(Buffer.concat(chunks).toString());
        if (data?.revision !== expectedRevision) {
          return json(res, 409, { error: '版本不一致，请先刷新合并' });
        }
        return json(res, 200, writeStoryboard(file, model.snapshot(data), { expectedRevision }));
      }
      if (req.method === 'POST' && path === '/api/upload') {
        if (!sameOrigin(req)) return json(res, 403, { error: '请从本地分镜表页面上传素材' });
        const parsed = safeAssetName(url.searchParams.get('name'));
        if (!parsed) return json(res, 400, { error: '不支持的素材文件名或格式' });
        const assetsDir = join(root, 'assets');
        mkdirSync(assetsDir, { recursive: true });
        const filename = uniqueAssetPath(assetsDir, parsed.stem, parsed.ext);
        const target = join(assetsDir, filename);
        let size = 0;
        const limit = 200 * 1024 * 1024;
        const out = createWriteStream(target, { flags: 'wx' });
        const writeError = new Promise((_, reject) => out.once('error', reject));
        try {
          for await (const chunk of req) {
            size += chunk.length;
            if (size > limit) throw Object.assign(new Error('素材超过 200 MB 上限'), { status: 413 });
            if (!out.write(chunk)) await Promise.race([new Promise(done => out.once('drain', done)), writeError]);
          }
          await Promise.race([new Promise((done, fail) => out.end(err => (err ? fail(err) : done()))), writeError]);
        } catch (err) {
          out.destroy();
          rmSync(target, { force: true });
          throw err;
        }
        return json(res, 200, { path: 'assets/' + filename });
      }
      if (!['GET', 'HEAD'].includes(req.method)) return json(res, 405, { error: '请求方法不支持' });
      if (path === '/api/storyboard') return json(res, 200, readStoryboard(file));
      const previewMatch = path.match(/^\/api\/template-preview\/([A-Za-z][A-Za-z0-9_-]*)\.(mp4|jpg)$/);
      if (previewMatch) {
        const [, id, ext] = previewMatch;
        const sub = ext === 'mp4' ? 'videos' : 'posters';
        const candidates = [
          join(motionPreviewRoot, sub, id + '.' + ext),
          join(root, 'previews', id + '.' + ext),
        ];
        for (const candidate of candidates) {
          if (!existsSync(candidate)) continue;
          const resolved = realpathSync(candidate);
          const allowed = resolved.startsWith(root + sep) ||
            (existsSync(motionPreviewRoot) && resolved.startsWith(realpathSync(motionPreviewRoot) + sep));
          if (allowed) return await stream(req, res, resolved, mime['.' + ext]);
        }
        return json(res, 404, { error: '模板预览尚未生成' });
      }
      if (path === '/') {
        // 用当前编辑器展示旧表，直到用户保存才更新磁盘文件。
        const html = renderStoryboardHtml(readStoryboard(file));
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Content-Length': Buffer.byteLength(html) });
        return res.end(html);
      }
      const type = mime[extname(path).toLowerCase()];
      if (type) {
        const resource = realpathSync(resolve(root, '.' + path));
        if (resource.startsWith(root + sep)) return await stream(req, res, resource, type);
      }
      json(res, 404, { error: '资源不存在' });
    } catch (e) {
      if (res.headersSent || res.destroyed) return;
      if (e.code === 'ENOENT') return json(res, 404, { error: '资源不存在' });
      json(res, e.status ?? 400, { error: e.message });
    }
  });
}
