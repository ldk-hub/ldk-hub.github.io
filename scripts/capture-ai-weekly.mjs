#!/usr/bin/env node
/**
 * scripts/capture-ai-weekly.mjs
 * 로컬 ../ai-weekly/dist (없으면 라이브 https://ldk-hub.github.io/ai-weekly/)에서
 * 최신 v4 화면 7종과 프로필 이미지를 캡처·최적화한다.
 */

import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { chromium } from 'playwright';
import { resolveChromiumExecutable } from './browser-helper.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const AW_DIST = path.resolve(ROOT, '..', 'ai-weekly', 'dist');
const OUT_DIR = path.join(ROOT, 'public', 'assets', 'images', 'ai-weekly');
const IMG_ROOT = path.join(ROOT, 'public', 'assets', 'images');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.ico': 'image/x-icon',
};

function startStaticServer(rootDir) {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
      let filePath = path.join(rootDir, urlPath === '/' ? 'index.html' : urlPath);
      if (!filePath.startsWith(rootDir)) {
        res.writeHead(403);
        res.end('Forbidden');
        return;
      }
      if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
        filePath = path.join(filePath, 'index.html');
      } else if (!fs.existsSync(filePath) && !path.extname(filePath)) {
        const htmlTry = `${filePath}.html`;
        if (fs.existsSync(htmlTry)) filePath = htmlTry;
      }
      if (!fs.existsSync(filePath)) {
        res.writeHead(404);
        res.end('Not found');
        return;
      }
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, url: `http://127.0.0.1:${addr.port}` });
    });
  });
}

async function optimizeProfile() {
  const rawProfile = path.join(ROOT, '.tmp', 'raw-profile.png');
  if (!fs.existsSync(rawProfile)) return;
  await sharp(rawProfile)
    .resize(256, 256, { fit: 'cover', position: 'center' })
    .webp({ quality: 88 })
    .toFile(path.join(IMG_ROOT, 'profile.webp'));
  await sharp(rawProfile)
    .resize(256, 256, { fit: 'cover', position: 'center' })
    .png({ compressionLevel: 9 })
    .toFile(path.join(IMG_ROOT, 'profile.png'));
  console.log('[profile] optimized profile.webp & profile.png (256x256)');
}

async function optimizeExistingImages() {
  const targets = [
    { file: 'bmad-monitor-hero.png', width: 1400 },
    { file: 'bmad-monitor-preview.png', width: 1200 },
  ];
  for (const t of targets) {
    const src = path.join(IMG_ROOT, t.file);
    if (!fs.existsSync(src)) continue;
    const out = src.replace(/\.png$/i, '.webp');
    await sharp(src)
      .resize({ width: t.width, withoutEnlargement: true })
      .webp({ quality: 84 })
      .toFile(out);
    console.log(`[image] generated ${path.basename(out)}`);
  }
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  await optimizeProfile();
  await optimizeExistingImages();

  const useLocal = fs.existsSync(path.join(AW_DIST, 'briefing.html'));
  let srvObj = null;
  let baseUrl = 'https://ldk-hub.github.io/ai-weekly';
  if (useLocal) {
    srvObj = await startStaticServer(AW_DIST);
    baseUrl = srvObj.url;
  }
  console.log(`[capture] source = ${useLocal ? 'local dist' : 'remote live'} (${baseUrl})`);

  const shots = [
    { name: 'screen_briefing', route: '/briefing.html', waitMs: 2200 },
    { name: 'screen_benchmarks', route: '/benchmarks.html', waitMs: 2600 },
    { name: 'screen_starboard', route: '/starboard.html', waitMs: 2400 },
    { name: 'screen_news', route: '/news.html', waitMs: 2000 },
    { name: 'screen_social', route: '/social.html', waitMs: 2000 },
    { name: 'screen_plugins', route: '/index.html', waitMs: 2000 },
    { name: 'screen_sanctuary', route: '/sanctuary.html', waitMs: 6500, webgl: true },
  ];

  const executablePath = resolveChromiumExecutable();
  const browser = await chromium.launch({
    headless: true,
    ...(executablePath ? { executablePath } : {}),
    args: [
      '--use-gl=angle',
      '--use-angle=swiftshader',
      '--enable-unsafe-swiftshader',
      '--ignore-gpu-blocklist',
      '--disable-dev-shm-usage',
    ],
  });

  try {
    const context = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      deviceScaleFactor: 1,
      colorScheme: 'dark',
    });

    for (const s of shots) {
      const page = await context.newPage();
      const targetUrl = `${baseUrl}${s.route}`;
      try {
        await page.addInitScript(() => {
          try { localStorage.setItem('aw-theme', 'dark'); } catch {}
        });
        await page.goto(targetUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
        await page.waitForLoadState('networkidle', { timeout: 12000 }).catch(() => {});
        await page.waitForTimeout(s.waitMs);

        // 다크 테마 보장
        await page.evaluate(() => {
          document.documentElement.setAttribute('data-theme', 'dark');
          // 웰컴/계절 팝업이나 오버레이가 화면을 가리는 경우 정리
          const intro = document.querySelector('#wl-loading, .wl-loading, .loading-overlay');
          if (intro && s_hide(intro)) intro.style.display = 'none';
          function s_hide(el) { return !!el; }
        }).catch(() => {});

        const rawBuf = await page.screenshot({ fullPage: false, timeout: 25000 });
        const pngOut = path.join(OUT_DIR, `${s.name}.png`);
        const webpOut = path.join(OUT_DIR, `${s.name}.webp`);

        await sharp(rawBuf)
          .resize(1280, 800, { fit: 'cover', position: 'top' })
          .png({ compressionLevel: 9, palette: true, quality: 88 })
          .toFile(pngOut);

        await sharp(rawBuf)
          .resize(1280, 800, { fit: 'cover', position: 'top' })
          .webp({ quality: 82 })
          .toFile(webpOut);

        const pngKb = (fs.statSync(pngOut).size / 1024).toFixed(1);
        const webpKb = (fs.statSync(webpOut).size / 1024).toFixed(1);
        console.log(`[capture] ${s.name}: png=${pngKb}KB webp=${webpKb}KB`);
      } catch (err) {
        console.warn(`[capture] WARN ${s.name}: ${err.message}`);
      } finally {
        await page.close();
      }
    }
    await context.close();
  } finally {
    await browser.close();
    if (srvObj) srvObj.server.close();
  }
}

main().catch((err) => {
  console.error('[capture] FAILED:', err);
  process.exit(1);
});
