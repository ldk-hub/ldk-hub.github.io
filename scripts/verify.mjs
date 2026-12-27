#!/usr/bin/env node
/**
 * scripts/verify.mjs
 * LDK Devlog v2 통합 자가 검증 게이트
 * - 단위 테스트 (node --test)
 * - 빌드 시간 (< 10s) 및 JS/CSS 번들 예산
 * - dist/ 필수 산출물, JSON-LD, SEO 메타, 깨진 내부 링크/로컬 이미지 0건, 금지어/레거시 스크립트 0건
 * - --e2e: Playwright 전체 빌드 라우트(37+개 전부) × 1440/360 전수 크롤링 + 인터랙션 E2E
 * - --live: 실제 https://ldk-hub.github.io/ 핵심 라우트 실브라우저 404/오류/UI 검증
 */

import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import zlib from 'node:zlib';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { BANNED_TERMS } from './build-ssg.mjs';
import { resolveChromiumExecutable } from './browser-helper.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const RUN_E2E = process.argv.includes('--e2e');
const RUN_LIVE = process.argv.includes('--live');
const LIVE_BASE = 'https://ldk-hub.github.io';

const BUDGETS = {
  buildSec: 10,
  jsRawKb: 60,
  jsGzipKb: 20,
  cssRawKb: 80,
};

function runStep(label, command) {
  const start = performance.now();
  const res = spawnSync(command, {
    cwd: ROOT,
    shell: true,
    stdio: 'pipe',
    encoding: 'utf8',
    maxBuffer: 20 * 1024 * 1024,
  });
  const sec = ((performance.now() - start) / 1000).toFixed(2);
  if (res.status !== 0) {
    console.error(`[verify] FAIL ${label} (${sec}s)\n${res.stdout}\n${res.stderr}`);
    process.exit(1);
  }
  console.log(`[verify] PASS ${label} (${sec}s)`);
  return Number(sec);
}

function collectHtmlFiles(dir, base = dir) {
  const list = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) list.push(...collectHtmlFiles(full, base));
    else if (entry.name.endsWith('.html')) list.push(path.relative(base, full).replace(/\\/g, '/'));
  }
  return list.sort();
}

function checkBudgets() {
  const assetsDir = path.join(DIST, 'assets');
  const errors = [];
  const files = fs.readdirSync(assetsDir);
  for (const f of files) {
    const full = path.join(assetsDir, f);
    if (f.endsWith('.js')) {
      const buf = fs.readFileSync(full);
      const rawKb = buf.length / 1024;
      const gzipKb = zlib.gzipSync(buf).length / 1024;
      console.log(`[bundle] JS ${f}: raw=${rawKb.toFixed(1)}KB gzip=${gzipKb.toFixed(1)}KB`);
      if (rawKb > BUDGETS.jsRawKb) errors.push(`JS raw 예산 초과: ${f} (${rawKb.toFixed(1)}KB > ${BUDGETS.jsRawKb}KB)`);
      if (gzipKb > BUDGETS.jsGzipKb) errors.push(`JS gzip 예산 초과: ${f} (${gzipKb.toFixed(1)}KB > ${BUDGETS.jsGzipKb}KB)`);
    } else if (f.endsWith('.css')) {
      const buf = fs.readFileSync(full);
      const rawKb = buf.length / 1024;
      console.log(`[bundle] CSS ${f}: raw=${rawKb.toFixed(1)}KB`);
      if (rawKb > BUDGETS.cssRawKb) errors.push(`CSS 예산 초과: ${f} (${rawKb.toFixed(1)}KB > ${BUDGETS.cssRawKb}KB)`);
    }
  }
  return errors;
}

function checkDistIntegrity() {
  const errors = [];
  const required = [
    'index.html', 'portfolio/index.html', 'about/index.html', 'categories/index.html',
    'tags/index.html', '404.html', 'search-index.json', 'feed.xml', 'sitemap.xml',
    'robots.txt', '.nojekyll',
  ];
  for (const rel of required) {
    if (!fs.existsSync(path.join(DIST, rel))) errors.push(`필수 산출물 누락: dist/${rel}`);
  }

  const htmlFiles = collectHtmlFiles(DIST);
  const brokenRefs = [];
  for (const rel of htmlFiles) {
    const full = path.join(DIST, rel);
    const html = fs.readFileSync(full, 'utf8');
    if (html.includes('http-equiv="refresh"')) continue;

    if (!/<title>[^<]+<\/title>/.test(html)) errors.push(`title 누락: ${rel}`);
    if (!/name="description"/.test(html)) errors.push(`description 누락: ${rel}`);
    if (!/rel="canonical"/.test(html)) errors.push(`canonical 누락: ${rel}`);
    if (rel !== '404.html' && !html.includes('application/ld+json')) errors.push(`JSON-LD 누락: ${rel}`);
    if (/<script[^>]+(?:disqus\.com|jquery)/i.test(html)) errors.push(`레거시 서드파티 스크립트(Disqus/jQuery) 잔존: ${rel}`);

    if (rel === 'portfolio/index.html' || rel === 'about/index.html' || rel.includes('ai-weekly-review')) {
      for (const term of BANNED_TERMS) {
        if (html.includes(term)) errors.push(`금지어 발견 (${term}): ${rel}`);
      }
    } else if (rel === 'index.html') {
      const heroBlock = html.split('id="posts-heading"')[0] || html;
      for (const term of BANNED_TERMS) {
        if (heroBlock.includes(term)) errors.push(`금지어 발견 (${term}): ${rel} (hero/projects)`);
      }
    }

    const refs = [...html.matchAll(/(?:href|src|srcset)="(\/(?!\/)[^"#?]+)/g)].map((m) => m[1]);
    for (const ref of refs) {
      const clean = decodeURIComponent(ref.split(' ')[0]);
      if (clean === '/' || clean === '/ai-weekly/' || clean.startsWith('/ai-weekly/')) continue;
      const diskPath = path.join(DIST, clean.replace(/^\//, ''));
      const exists = fs.existsSync(diskPath) || fs.existsSync(path.join(diskPath, 'index.html'));
      if (!exists) brokenRefs.push(`${rel} -> ${ref}`);
    }
  }
  if (brokenRefs.length > 0) {
    errors.push(`깨진 내부 링크/이미지 ${brokenRefs.length}건:\n  - ${brokenRefs.slice(0, 15).join('\n  - ')}`);
  }

  console.log(`[verify] checked ${htmlFiles.length} HTML files, brokenRefs=${brokenRefs.length}`);
  return errors;
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
};

function startServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
      let filePath = path.join(DIST, urlPath === '/' ? 'index.html' : urlPath);
      if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
        filePath = path.join(filePath, 'index.html');
      }
      if (!fs.existsSync(filePath)) {
        res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end('Not found');
        return;
      }
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => {
      resolve({ server, url: `http://127.0.0.1:${server.address().port}` });
    });
  });
}

async function runE2E() {
  const { server, url } = await startServer();
  const shotDir = path.join(ROOT, '.tmp', 'screenshots');
  fs.mkdirSync(shotDir, { recursive: true });

  const htmlFiles = collectHtmlFiles(DIST);
  const allRoutes = htmlFiles
    .filter((f) => f !== '404.html')
    .map((f) => ({
      file: f,
      path: f === 'index.html' ? '/' : `/${f.replace(/index\.html$/, '')}`,
      isRedirect: fs.readFileSync(path.join(DIST, f), 'utf8').includes('http-equiv="refresh"'),
    }));

  const shotMap = {
    '/': 'home',
    '/portfolio/': 'portfolio',
    '/about/': 'about',
    '/project/ai/ai-weekly-review/': 'post-ai-weekly',
    '/project/web3d/weekly-seoul-3d-web-game/': 'post-weekly-seoul',
    '/backend/vue3_pinia_nuxt_typescript/': 'post-vue3',
  };

  const executablePath = resolveChromiumExecutable();
  const browser = await chromium.launch({
    headless: true,
    ...(executablePath ? { executablePath } : {}),
  });
  const errors = [];

  try {
    for (const vp of [
      { width: 1440, height: 900, label: '1440' },
      { width: 360, height: 800, label: '360' },
    ]) {
      const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
      for (const r of allRoutes) {
        const page = await ctx.newPage();
        const pageErrors = [];
        page.on('pageerror', (e) => pageErrors.push(e.message));
        page.on('console', (m) => {
          if (m.type() === 'error') {
            const loc = m.location()?.url || '';
            if (loc.startsWith(url) || !loc) pageErrors.push(m.text());
          }
        });
        page.on('response', (res) => {
          if (res.status() >= 400 && (res.url().startsWith(url) || vp.label === '1440')) {
            pageErrors.push(`HTTP ${res.status()} ${res.url()}`);
          }
        });

        await page.goto(`${url}${encodeURI(r.path)}`, { waitUntil: 'domcontentloaded', timeout: 20000 });

        if (r.isRedirect) {
          await page.waitForURL((u) => !u.pathname.includes('MSA'), { timeout: 5000 }).catch(() => {});
          const finalUrl = page.url();
          if (!finalUrl.endsWith('/architecture/msa-project/')) {
            errors.push(`리다이렉트 실패 ${r.path} (${vp.label}) -> ${finalUrl}`);
          }
          if (pageErrors.length > 0) errors.push(`런타임 오류 ${r.path} (${vp.label}): ${pageErrors.join(' | ')}`);
          await page.close();
          continue;
        }

        await page.waitForTimeout(vp.label === '1440' ? 200 : 120);

        const metrics = await page.evaluate(async (checkImgs) => {
          const imgs = [...document.querySelectorAll('img')];
          if (checkImgs) {
            for (const img of imgs) if (img.loading === 'lazy') img.loading = 'eager';
            await Promise.all(
              imgs.map((img) => {
                const src = img.getAttribute('src');
                if (!src || src.trim() === '' || img.complete) return Promise.resolve();
                return new Promise((res) => {
                  const t = setTimeout(res, 4000);
                  img.addEventListener('load', () => { clearTimeout(t); res(); }, { once: true });
                  img.addEventListener('error', () => { clearTimeout(t); res(); }, { once: true });
                });
              })
            );
          }
          const brokenImgs = checkImgs
            ? imgs
                .filter((img) => {
                  const src = img.getAttribute('src');
                  return src && src.trim() !== '' && (!img.complete || img.naturalWidth === 0);
                })
                .map((img) => img.getAttribute('src'))
            : [];
          const brokenAnchors = [...document.querySelectorAll('a[href]')]
            .map((a) => a.getAttribute('href'))
            .filter((h) => h && h.startsWith('#') && h.length > 1)
            .filter((h) => !document.getElementById(decodeURIComponent(h.slice(1))));
          const nav = performance.getEntriesByType('navigation')[0];
          return {
            overflow: document.documentElement.scrollWidth - window.innerWidth,
            dclMs: nav ? Math.round(nav.domContentLoadedEventEnd) : 0,
            brokenImgs,
            brokenAnchors,
          };
        }, vp.label === '1440');

        if (metrics.overflow > 1) errors.push(`가로 오버플로우 ${r.path} (${vp.label}): +${metrics.overflow}px`);
        if (metrics.dclMs > 1000) errors.push(`초기 로드 지연 ${r.path} (${vp.label}): DCL ${metrics.dclMs}ms`);
        if (metrics.brokenImgs.length > 0) errors.push(`깨진 이미지 ${r.path}: ${metrics.brokenImgs.join(', ')}`);
        if (metrics.brokenAnchors.length > 0) errors.push(`깨진 앵커 ${r.path}: ${metrics.brokenAnchors.join(', ')}`);
        if (pageErrors.length > 0) errors.push(`런타임 오류 ${r.path} (${vp.label}): ${pageErrors.join(' | ')}`);

        const shotName = shotMap[r.path];
        if (shotName && (vp.label === '1440' || shotName === 'home' || shotName === 'portfolio')) {
          await page.screenshot({ path: path.join(shotDir, `${shotName}-${vp.label}-dark.png`), fullPage: false });
        }
        await page.close();
      }
      await ctx.close();
    }

    // 인터랙션 E2E (테마 토글 · Cmd+K · 포트폴리오 탭/필터 · TOC · 라이트박스)
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();

    await page.goto(`${url}/`, { waitUntil: 'networkidle' });
    const darkBg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    await page.click('#theme-toggle');
    await page.waitForTimeout(150);
    const lightBg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    if (darkBg === lightBg) errors.push(`테마 토글 실패: ${darkBg} === ${lightBg}`);
    await page.screenshot({ path: path.join(shotDir, 'home-1440-light.png'), fullPage: false });

    await page.click('#cmdk-open');
    await page.fill('#cmdk-input', '위클리 서울');
    await page.waitForTimeout(250);
    if ((await page.locator('#cmdk-results .cmdk-item').count()) < 1) {
      errors.push('Cmd+K 검색 결과 0건 (위클리 서울)');
    }
    await page.keyboard.press('Escape');

    await page.goto(`${url}/portfolio/`, { waitUntil: 'networkidle' });
    await page.click('#tab-ai-weekly-adr');
    if (await page.locator('#ai-weekly-adr').isHidden()) errors.push('포트폴리오 ADR 탭 전환 실패');
    await page.click('#tab-ai-weekly-gal');
    await page.click('[data-star-filter="security"]');
    if ((await page.locator('#star-grid .star-card:visible').count()) < 1) {
      errors.push('포트폴리오 STAR 보안 필터 결과 0건');
    }
    await page.screenshot({ path: path.join(shotDir, 'portfolio-1440-light.png'), fullPage: false });

    await page.goto(`${url}/project/ai/ai-weekly-review/`, { waitUntil: 'networkidle' });
    const tocCount = await page.locator('.toc-rail .toc-link').count();
    if (tocCount < 2) errors.push(`포스트 TOC 부족: ${tocCount}`);
    const firstImg = page.locator('.prose img').first();
    if (await firstImg.count()) {
      await firstImg.click();
      await page.waitForTimeout(150);
      if (!(await page.locator('#lightbox-dialog').evaluate((el) => el.open))) {
        errors.push('이미지 라이트박스 열기 실패');
      }
      await page.click('#lightbox-close');
    }

    await ctx.close();
  } finally {
    await browser.close();
    server.close();
  }

  console.log(`[verify:e2e] crawled ${allRoutes.length} routes x 2 viewports — errors=${errors.length}`);
  return errors;
}

async function runLiveE2E() {
  const routes = [
    '/',
    '/portfolio/',
    '/about/',
    '/categories/',
    '/tags/',
    '/project/ai/ai-weekly-review/',
    '/project/web3d/weekly-seoul-3d-web-game/',
    '/대시보드/realtime_system/',
    '/backend/vue3_pinia_nuxt_typescript/',
    '/search-index.json',
  ];

  const executablePath = resolveChromiumExecutable();
  const browser = await chromium.launch({
    headless: true,
    ...(executablePath ? { executablePath } : {}),
  });
  const errors = [];

  try {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    for (const r of routes) {
      const page = await ctx.newPage();
      const target = `${LIVE_BASE}${encodeURI(r)}`;
      const pageErrs = [];
      page.on('pageerror', (e) => pageErrs.push(e.message));
      page.on('response', (res) => {
        if (res.status() >= 400) pageErrs.push(`HTTP ${res.status()} ${res.url()}`);
      });

      const resp = await page.goto(target, { waitUntil: 'domcontentloaded', timeout: 20000 }).catch((e) => {
        pageErrs.push(e.message);
        return null;
      });
      const status = resp ? resp.status() : 0;
      if (status !== 200) {
        errors.push(`LIVE ${status} ${r}`);
        await page.close();
        continue;
      }

      if (r.endsWith('.json')) {
        console.log(`[live] 200 ${r}`);
        await page.close();
        continue;
      }

      await page.waitForTimeout(400);
      const check = await page.evaluate(() => {
        const isV2 = Boolean(document.getElementById('cmdk-dialog'));
        const brokenImgs = [...document.querySelectorAll('img')]
          .filter((img) => {
            const src = img.getAttribute('src');
            return src && src.trim() !== '' && img.complete && img.naturalWidth === 0;
          })
          .map((img) => img.getAttribute('src'));
        const brokenAnchors = [...document.querySelectorAll('a[href]')]
          .map((a) => a.getAttribute('href'))
          .filter((h) => h && h.startsWith('#') && h.length > 1)
          .filter((h) => !document.getElementById(decodeURIComponent(h.slice(1))));
        return { isV2, brokenImgs, brokenAnchors, title: document.title };
      });
      console.log(`[live] 200 v2=${check.isV2} ${r} (${check.title})`);
      if (!check.isV2) errors.push(`LIVE 구버전(v2 아님): ${r}`);
      if (check.brokenImgs.length) errors.push(`LIVE 깨진 이미지 ${r}: ${check.brokenImgs.join(', ')}`);
      if (check.brokenAnchors.length) errors.push(`LIVE 깨진 앵커 ${r}: ${check.brokenAnchors.join(', ')}`);
      if (pageErrs.length) errors.push(`LIVE 런타임 오류 ${r}: ${pageErrs.join(' | ')}`);

      if (r === '/') {
        const darkBg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
        await page.click('#theme-toggle');
        await page.waitForTimeout(150);
        const lightBg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
        if (darkBg === lightBg) errors.push('LIVE 테마 토글 실패');
        await page.click('#cmdk-open');
        await page.fill('#cmdk-input', 'AI위클리');
        await page.waitForTimeout(300);
        if ((await page.locator('#cmdk-results .cmdk-item').count()) < 1) {
          errors.push('LIVE Cmd+K 검색 결과 0건');
        }
      }
      await page.close();
    }
    await ctx.close();
  } finally {
    await browser.close();
  }
  return errors;
}

async function main() {
  if (RUN_LIVE) {
    const errors = await runLiveE2E();
    if (errors.length > 0) {
      console.error('[verify:live] FAILED:\n' + errors.map((e) => `  - ${e}`).join('\n'));
      process.exit(1);
    }
    console.log('[verify:live] ALL LIVE CHECKS PASSED');
    return;
  }

  runStep('unit tests', 'npm run test:unit');
  const buildSec = runStep('build (vite + ssg)', 'npm run build');
  const errors = [];
  if (buildSec > BUDGETS.buildSec) {
    errors.push(`빌드 시간 예산 초과: ${buildSec}s > ${BUDGETS.buildSec}s`);
  }
  errors.push(...checkBudgets());
  errors.push(...checkDistIntegrity());

  if (RUN_E2E) {
    errors.push(...(await runE2E()));
  }

  if (errors.length > 0) {
    console.error('[verify] FAILED:\n' + errors.map((e) => `  - ${e}`).join('\n'));
    process.exit(1);
  }
  console.log('[verify] ALL CHECKS PASSED');
}

main().catch((err) => {
  console.error('[verify] ERROR:', err);
  process.exit(1);
});
