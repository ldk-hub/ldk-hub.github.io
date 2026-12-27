#!/usr/bin/env node
/**
 * scripts/verify.mjs
 * LDK Devlog v2 통합 자가 검증 게이트
 * - 단위 테스트 (node --test)
 * - 빌드 시간 (< 10s) 및 JS/CSS 번들 예산
 * - dist/ 필수 산출물, JSON-LD, SEO 메타, 깨진 내부 링크/로컬 이미지 0건, 금지어/Disqus/jQuery 0건
 * - --e2e: Playwright 7개 핵심 라우트 × 1440/360 실브라우저 E2E + 시각 검수 스크린샷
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
  const required = ['index.html', 'portfolio/index.html', 'about/index.html', 'categories/index.html', 'tags/index.html', '404.html', 'search-index.json', 'feed.xml', 'sitemap.xml', 'robots.txt', '.nojekyll'];
  for (const rel of required) {
    if (!fs.existsSync(path.join(DIST, rel))) errors.push(`필수 산출물 누락: dist/${rel}`);
  }

  const htmlFiles = collectHtmlFiles(DIST);
  const brokenRefs = [];
  for (const rel of htmlFiles) {
    const full = path.join(DIST, rel);
    const html = fs.readFileSync(full, 'utf8');
    // 리다이렉트 스텁 스킵
    if (html.includes('http-equiv="refresh"')) continue;

    if (!/<title>[^<]+<\/title>/.test(html)) errors.push(`title 누락: ${rel}`);
    if (!/name="description"/.test(html)) errors.push(`description 누락: ${rel}`);
    if (!/rel="canonical"/.test(html)) errors.push(`canonical 누락: ${rel}`);
    if (rel !== '404.html' && !html.includes('application/ld+json')) errors.push(`JSON-LD 누락: ${rel}`);

    if (/<script[^>]+(?:disqus\.com|jquery)/i.test(html)) errors.push(`레거시 서드파티 스크립트(Disqus/jQuery) 잔존: ${rel}`);

    // 주요 SSOT 영역 금지어 검사 (홈은 포스트 작성일 2020-04-XX 오탐을 제외하고 hero/project 영역만 검사)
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

    // 내부 href / 로컬 src 실존 확인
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

  const executablePath = resolveChromiumExecutable();
  const browser = await chromium.launch({
    headless: true,
    ...(executablePath ? { executablePath } : {}),
  });
  const errors = [];

  try {
    const routes = [
      { path: '/', shot: 'home' },
      { path: '/portfolio/', shot: 'portfolio' },
      { path: '/about/', shot: 'about' },
      { path: '/categories/' },
      { path: '/tags/' },
      { path: '/project/ai/ai-weekly-review/', shot: 'post-ai-weekly' },
      { path: '/대시보드/realtime_system/' },
    ];

    for (const vp of [
      { width: 1440, height: 900, label: '1440' },
      { width: 360, height: 800, label: '360' },
    ]) {
      const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
      for (const r of routes) {
        const page = await ctx.newPage();
        const pageErrors = [];
        page.on('pageerror', (e) => pageErrors.push(e.message));
        page.on('console', (m) => {
          if (m.type() === 'error') {
            const loc = m.location()?.url || '';
            // 오프라인/외부 도메인 차단 noise는 로컬 오류와 분리
            if (loc.startsWith(url) || !loc) pageErrors.push(m.text());
          }
        });
        page.on('response', (res) => {
          if (res.url().startsWith(url) && res.status() >= 400) {
            pageErrors.push(`HTTP ${res.status()} ${res.url()}`);
          }
        });

        await page.goto(`${url}${encodeURI(r.path)}`, { waitUntil: 'domcontentloaded', timeout: 15000 });
        await page.waitForTimeout(300);

        const metrics = await page.evaluate(() => {
          const nav = performance.getEntriesByType('navigation')[0];
          return {
            overflow: document.documentElement.scrollWidth - window.innerWidth,
            dclMs: nav ? Math.round(nav.domContentLoadedEventEnd) : 0,
            bg: getComputedStyle(document.body).backgroundColor,
          };
        });

        if (metrics.overflow > 1) {
          errors.push(`가로 오버플로우 ${r.path} (${vp.label}): +${metrics.overflow}px`);
        }
        if (metrics.dclMs > 500) {
          errors.push(`초기 로드 지연 ${r.path} (${vp.label}): DCL ${metrics.dclMs}ms`);
        }
        if (pageErrors.length > 0) {
          errors.push(`런타임 오류 ${r.path} (${vp.label}): ${pageErrors.join(' | ')}`);
        }

        if (r.shot && (vp.label === '1440' || r.shot === 'home' || r.shot === 'portfolio')) {
          await page.screenshot({ path: path.join(shotDir, `${r.shot}-${vp.label}-dark.png`), fullPage: false });
        }
        await page.close();
      }
      await ctx.close();
    }

    // 인터랙션 E2E (테마 토글 · Cmd+K 검색 · 포트폴리오 탭/필터 · 라이트박스 · 코드 복사)
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();

    // 1. 홈 테마 토글 + 라이트 스크린샷 + Cmd+K
    await page.goto(`${url}/`, { waitUntil: 'networkidle' });
    const darkBg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    await page.click('#theme-toggle');
    await page.waitForTimeout(150);
    const lightBg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    if (darkBg === lightBg) errors.push(`테마 토글 실패: ${darkBg} === ${lightBg}`);
    await page.screenshot({ path: path.join(shotDir, 'home-1440-light.png'), fullPage: false });

    await page.click('#cmdk-open');
    await page.fill('#cmdk-input', 'AI위클리');
    await page.waitForTimeout(300);
    const cmdkCount = await page.locator('#cmdk-results .cmdk-item').count();
    if (cmdkCount < 1) errors.push('Cmd+K 검색 결과 0건 (AI위클리)');
    await page.keyboard.press('Escape');

    // 2. 포트폴리오 탭 & STAR 필터 & 라이트 스크린샷
    await page.goto(`${url}/portfolio/`, { waitUntil: 'networkidle' });
    await page.click('#tab-ai-weekly-adr');
    const adrHidden = await page.locator('#ai-weekly-adr').isHidden();
    if (adrHidden) errors.push('포트폴리오 ADR 탭 전환 실패');
    await page.click('#tab-ai-weekly-gal');
    await page.waitForTimeout(150);
    await page.click('[data-star-filter="security"]');
    const visibleStars = await page.locator('#star-grid .star-card:visible').count();
    if (visibleStars < 1) errors.push('포트폴리오 STAR 보안 필터 결과 0건');
    await page.screenshot({ path: path.join(shotDir, 'portfolio-1440-light.png'), fullPage: false });

    // 3. 포스트 코드 복사 & 라이트박스
    await page.goto(`${url}/project/ai/ai-weekly-review/`, { waitUntil: 'networkidle' });
    const tocCount = await page.locator('.toc-rail .toc-link').count();
    if (tocCount < 2) errors.push(`포스트 TOC 부족: ${tocCount}`);
    const firstImg = page.locator('.prose img').first();
    if (await firstImg.count()) {
      await firstImg.click();
      await page.waitForTimeout(150);
      const lbOpen = await page.locator('#lightbox-dialog').evaluate((el) => el.open);
      if (!lbOpen) errors.push('이미지 라이트박스 열기 실패');
      await page.click('#lightbox-close');
    }

    await ctx.close();
  } finally {
    await browser.close();
    server.close();
  }

  console.log(`[verify:e2e] completed — errors=${errors.length}`);
  return errors;
}

async function main() {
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
