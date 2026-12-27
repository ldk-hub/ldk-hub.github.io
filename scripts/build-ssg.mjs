#!/usr/bin/env node
/**
 * scripts/build-ssg.mjs
 * LDK Devlog v2 — Vite 8 manifest + 마크다운/JSON SSOT 기반 초경량 정적 사이트 생성기(SSG)
 *
 * 생성 산출물 (dist/):
 * - / (홈: 에디토리얼 히어로, 라이브 AI위클리 텔레메트리, 대표 3대 프로젝트, 필터형 30편 그리드)
 * - /portfolio/ (인터랙티브 포트폴리오: 아키텍처/ADR/갤러리 탭 + STAR 필터)
 * - /about/ (개발자 소개 & 9년 경력 — 인쇄 최적화)
 * - /categories/, /tags/, /404.html
 * - 기존 Jekyll 100% 호환 퍼머링크 30편 + MSA project 리다이렉트 2종
 * - /search-index.json, /feed.xml, /sitemap.xml, /robots.txt, /.nojekyll
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import matter from 'gray-matter';
import { Marked } from 'marked';
import hljs from 'highlight.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const POSTS_DIR = path.join(ROOT, '_posts');
const CONTENT_DIR = path.join(ROOT, 'content');
const LIVE_SYNC_PATH = path.join(ROOT, 'src', 'data', 'live-sync.json');

export const SITE_URL = 'https://ldk-hub.github.io';
export const SITE_NAME = 'LDK Devlog';
export const SITE_DESC = '9년 차 시니어 백엔드·프로덕트 엔지니어 이동옥의 기술 블로그 및 포트폴리오. 실행계획 기반 DB 튜닝, 캐시 장애 격리, AI 데이터 파이프라인.';
const GITHUB_PROFILE_URL = 'https://github.com/ldk-hub';
const GITHUB_ICON_SVG = '<svg width="15" height="15" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z"/></svg>';
const SEARCH_ICON_SVG = '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="7" cy="7" r="4.5"/><path d="m10.5 10.5 3 3"/></svg>';

export const BANNED_TERMS = [
  '프롬', 'Phrom', '로보어드바이저', 'FIDO', '곤지암', 'Quartz',
  'Redisson', 'ZSet', 'Resilience4j', 'Text-to-SQL', '텍스트투SQL',
  '15억', '표창', 'RAG', '시맨틱', '2020-04', '2014-03', '2015-08',
  '2014.02', '2021.11', '2020.06', '2016.09', '2015.05',
  '데이터플랫폼팀', '금융클라우드팀',
];

function formatDateOnly(val, fallback = '2020-01-01') {
  if (!val) return fallback;
  if (val instanceof Date && !Number.isNaN(val.getTime())) {
    const kst = new Date(val.getTime() + 9 * 60 * 60 * 1000);
    return kst.toISOString().slice(0, 10);
  }
  const s = String(val).trim();
  const m = s.match(/^(\d{4}-\d{2}-\d{2})/);
  return m ? m[1] : fallback;
}

function unescapeHtmlEntities(str) {
  return String(str || '')
    .replaceAll('&amp;', '&')
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&quot;', '"')
    .replaceAll('&#39;', "'");
}

export function escapeHtml(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function slugifySegment(seg) {
  return String(seg || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '-');
}

export function buildPermalink(filename, categories = []) {
  const m = filename.match(/^(\d{4}-\d{2}-\d{2})-(.+)\.md$/i);
  const slug = m ? m[2] : filename.replace(/\.md$/i, '');
  const catPath = categories
    .map((c) => slugifySegment(c))
    .filter(Boolean)
    .join('/');
  return catPath ? `/${catPath}/${slug}/` : `/${slug}/`;
}

export function slugifyHeading(text, used = new Map()) {
  const plain = String(text || '')
    .replace(/<[^>]+>/g, '')
    .replace(/[`*_~]/g, '')
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '') || 'section';

  const count = used.get(plain) || 0;
  used.set(plain, count + 1);
  return count === 0 ? plain : `${plain}-${count}`;
}

export function preprocessMarkdown(raw) {
  let out = String(raw || '');
  // 죽은 히트 카운터 외부 링크 래퍼 전체 제거 (이미지 단독 제거보다 먼저 실행)
  out = out.replace(
    /\[!\[[^\]]*\]\(https?:\/\/(?:hits\.dwyl\.io|hits\.seeyoufarm\.com)[^)]*\)\]\([^)]*\)/gi,
    ''
  );
  // 죽은 히트 카운터 단독 이미지 제거(HTTP 혼합콘텐츠·404 유발)
  out = out.replace(/!\[[^\]]*\]\(https?:\/\/(?:hits\.dwyl\.io|hits\.seeyoufarm\.com)[^)]*\)/gi, '');
  // Kramdown 인라인 속성 제거 (예: {:width="40%" height="40%"})
  out = out.replace(/\{:[^}\r\n]+\}/g, '');

  // 펜스 코드 블록 바깥의 원시 <script>/<\/script> 태그가 브라우저 HTML 파서를 삼키는 문제 방지
  const lines = out.split(/\r?\n/);
  let inFence = false;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (/^\s*```/.test(line)) {
      inFence = !inFence;
      continue;
    }
    if (!inFence && /<\/?script\b/i.test(line)) {
      lines[i] = line.replace(/<(\/?script\b[^>]*)>/gi, '`<$1>`');
    }
  }
  return lines.join('\n');
}

export function estimateReadingMinutes(markdownText) {
  const plain = String(markdownText || '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]+\)/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, '');
  return Math.max(1, Math.round(plain.length / 450));
}

export function createMarkdownRenderer() {
  const toc = [];
  const usedIds = new Map();

  const marked = new Marked({
    gfm: true,
    breaks: false,
  });

  marked.use({
    renderer: {
      heading({ tokens, depth }) {
        const text = this.parser.parseInline(tokens);
        const plain = unescapeHtmlEntities(text.replace(/<[^>]+>/g, ''));
        const id = slugifyHeading(plain, usedIds);
        if (depth === 2 || depth === 3) {
          toc.push({ depth, id, text: plain });
        }
        return `<h${depth} id="${escapeHtml(id)}">${text}</h${depth}>\n`;
      },
      code({ text, lang }) {
        const rawLang = (lang || '').trim().split(/\s+/)[0].toLowerCase();
        const label = rawLang || 'text';
        let highlighted = '';
        if (rawLang && hljs.getLanguage(rawLang)) {
          highlighted = hljs.highlight(text, { language: rawLang }).value;
        } else {
          highlighted = escapeHtml(text);
        }
        return `<div class="code-block"><div class="code-head"><span>${escapeHtml(label)}</span><button type="button" class="code-copy" aria-label="코드 복사">복사</button></div><pre><code class="hljs language-${escapeHtml(label)}">${highlighted}</code></pre></div>\n`;
      },
      image({ href, title, text }) {
        const safeHref = href || '';
        const titleAttr = title ? ` title="${escapeHtml(title)}"` : '';
        return `<img src="${escapeHtml(safeHref)}" alt="${escapeHtml(text || '')}"${titleAttr} loading="lazy" decoding="async" />`;
      },
      link({ href, title, tokens }) {
        const text = this.parser.parseInline(tokens);
        const url = href || '#';
        const isExt = /^https?:\/\//i.test(url) && !url.startsWith(SITE_URL);
        const titleAttr = title ? ` title="${escapeHtml(title)}"` : '';
        const extAttr = isExt ? ' target="_blank" rel="noopener noreferrer"' : '';
        return `<a href="${escapeHtml(url)}"${titleAttr}${extAttr}>${text}</a>`;
      },
      table(token) {
        const header = token.header
          .map((cell) => `<th>${this.parser.parseInline(cell.tokens)}</th>`)
          .join('');
        const body = token.rows
          .map(
            (row) =>
              `<tr>${row.map((cell) => `<td>${this.parser.parseInline(cell.tokens)}</td>`).join('')}</tr>`
          )
          .join('\n');
        return `<div class="table-wrap"><table><thead><tr>${header}</tr></thead><tbody>${body}</tbody></table></div>\n`;
      },
    },
  });

  return {
    render(md) {
      toc.length = 0;
      usedIds.clear();
      const html = marked.parse(preprocessMarkdown(md));
      return { html, toc: [...toc] };
    },
  };
}

function loadAssetsFromManifest() {
  const manifestPath = path.join(DIST, '.vite', 'manifest.json');
  if (!fs.existsSync(manifestPath)) {
    throw new Error(`Vite manifest가 없습니다: ${manifestPath}. 먼저 npm run build:client를 실행하세요.`);
  }
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  const entry = manifest['src/client/main.js'] || Object.values(manifest).find((x) => x.isEntry);
  if (!entry) throw new Error('Vite manifest에서 main.js 엔트리를 찾을 수 없습니다.');

  const cssFiles = [];
  if (Array.isArray(entry.css)) cssFiles.push(...entry.css);
  for (const item of Object.values(manifest)) {
    if (item.file && item.file.endsWith('.css') && !cssFiles.includes(item.file)) {
      cssFiles.push(item.file);
    }
  }
  return {
    js: `/${entry.file}`,
    css: cssFiles.map((f) => `/${f}`),
  };
}

function renderHead({ title, description, canonicalPath, ogImage, jsonLd, assets, noindex = false }) {
  const fullTitle = title === SITE_NAME ? `${SITE_NAME} | 백엔드 · AI 엔지니어링 블로그` : `${title} | ${SITE_NAME}`;
  const canonical = `${SITE_URL}${canonicalPath}`;
  const imgUrl = ogImage
    ? ogImage.startsWith('http')
      ? ogImage
      : `${SITE_URL}${ogImage}`
    : `${SITE_URL}/assets/images/ai-weekly/screen_briefing.png`;
  const cssLinks = assets.css.map((href) => `<link rel="stylesheet" href="${escapeHtml(href)}">`).join('\n  ');
  const jsonLdScript = jsonLd
    ? `<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>`
    : '';

  return `<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(fullTitle)}</title>
  <meta name="description" content="${escapeHtml(description)}">
  ${noindex ? '<meta name="robots" content="noindex,follow">' : ''}
  <link rel="canonical" href="${escapeHtml(canonical)}">
  <link rel="alternate" type="application/atom+xml" title="${SITE_NAME} Feed" href="/feed.xml">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="${SITE_NAME}">
  <meta property="og:title" content="${escapeHtml(fullTitle)}">
  <meta property="og:description" content="${escapeHtml(description)}">
  <meta property="og:url" content="${escapeHtml(canonical)}">
  <meta property="og:image" content="${escapeHtml(imgUrl)}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escapeHtml(fullTitle)}">
  <meta name="twitter:description" content="${escapeHtml(description)}">
  <meta name="twitter:image" content="${escapeHtml(imgUrl)}">
  <meta name="theme-color" content="#060a11">
  <link rel="icon" type="image/svg+xml" href="/favicon.svg">
  <script>(function(){try{var t=localStorage.getItem('ldk-theme');if(t!=='light'&&t!=='dark')t='dark';document.documentElement.setAttribute('data-theme',t);}catch(e){document.documentElement.setAttribute('data-theme','dark');}})();</script>
  ${cssLinks}
  <script type="module" src="${escapeHtml(assets.js)}"></script>
  ${jsonLdScript}
</head>`;
}

const NAV_ITEMS = [
  { label: '포스트', href: '/' },
  { label: '포트폴리오', href: '/portfolio/' },
  { label: '소개', href: '/about/' },
  { label: '카테고리', href: '/categories/' },
  { label: '태그', href: '/tags/' },
];

function renderHeader(currentPath) {
  const links = NAV_ITEMS.map((item) => {
    const active = item.href === '/' ? currentPath === '/' : currentPath.startsWith(item.href);
    return `<a href="${item.href}" class="nav-link"${active ? ' aria-current="page"' : ''}>${item.label}</a>`;
  }).join('');

  return `<a href="#main" class="skip-link">본문으로 건너뛰기</a>
<header class="site-header">
  <div class="container header-inner">
    <a href="/" class="brand" aria-label="LDK Devlog 홈">
      <span class="brand-mark" aria-hidden="true">LD</span>
      <span>LDK Devlog</span>
    </a>
    <nav class="nav-links hide-mobile" aria-label="주요 메뉴">
      ${links}
    </nav>
    <div class="header-actions">
      <button type="button" id="cmdk-open" class="icon-btn" aria-label="검색 열기 (단축키 Ctrl+K)">
        ${SEARCH_ICON_SVG}
        <span class="hide-mobile">검색</span>
        <span class="kbd hide-mobile">⌘K</span>
      </button>
      <button type="button" id="theme-toggle" class="icon-btn" aria-label="라이트 모드로 전환" aria-pressed="false">
        <span class="theme-icon" aria-hidden="true">☀</span>
      </button>
      <a href="${GITHUB_PROFILE_URL}" class="header-gh" target="_blank" rel="noopener noreferrer" aria-label="ldk-hub GitHub 프로필로 이동 (새 탭)">${GITHUB_ICON_SVG}<span>GitHub</span><span class="hide-mobile" aria-hidden="true">↗</span></a>
      <a href="https://ldk-hub.github.io/ai-weekly/" class="header-ext hide-mobile" target="_blank" rel="noopener noreferrer">AI위클리 ↗</a>
      <button type="button" id="mobile-menu-open" class="icon-btn hide-desktop" aria-label="메뉴 열기" aria-expanded="false">메뉴</button>
    </div>
  </div>
</header>
<div id="mobile-nav" class="mobile-nav" hidden>
  <div class="mobile-nav-panel" role="dialog" aria-modal="true" aria-label="모바일 메뉴">
    <div class="mobile-nav-head">
      <strong>메뉴</strong>
      <button type="button" id="mobile-menu-close" class="icon-btn" aria-label="메뉴 닫기">닫기</button>
    </div>
    ${links}
    <a href="${GITHUB_PROFILE_URL}" class="header-gh header-gh--block" target="_blank" rel="noopener noreferrer">${GITHUB_ICON_SVG}<span>GitHub @ldk-hub ↗</span></a>
    <a href="https://ldk-hub.github.io/ai-weekly/" class="header-ext" target="_blank" rel="noopener noreferrer">AI위클리 라이브 ↗</a>
  </div>
</div>`;
}

function renderFooter() {
  const year = new Date().getFullYear();
  return `<footer class="site-footer">
  <div class="container">
    <div class="footer-grid">
      <div>
        <div class="footer-brand">LDK Devlog</div>
        <p class="footer-copy">9년 차 시니어 백엔드·프로덕트 엔지니어 이동옥. 장애가 전파되지 않는 아키텍처와 실측 근거 기반 엔지니어링 기록을 남깁니다.</p>
      </div>
      <div>
        <div class="footer-head">탐색</div>
        <ul class="footer-links">
          <li><a href="/">전체 포스트</a></li>
          <li><a href="/portfolio/">기술 포트폴리오</a></li>
          <li><a href="/about/">개발자 소개</a></li>
          <li><a href="/categories/">카테고리</a></li>
        </ul>
      </div>
      <div>
        <div class="footer-head">외부 링크</div>
        <ul class="footer-links">
          <li><a href="https://ldk-hub.github.io/ai-weekly/" target="_blank" rel="noopener noreferrer">AI위클리 ↗</a></li>
          <li><a href="https://github.com/ldk-hub" target="_blank" rel="noopener noreferrer">GitHub ↗</a></li>
          <li><a href="mailto:orm6711@gmail.com">이메일 문의</a></li>
          <li><a href="/feed.xml">Atom 피드</a></li>
        </ul>
      </div>
    </div>
    <div class="footer-bottom">
      <span>© ${year} 이동옥 (ldk-hub)</span>
      <span>Vite 8 · Node SSG · 서드파티 트래커 0건</span>
    </div>
  </div>
</footer>
<dialog id="cmdk-dialog" class="cmdk-dialog" aria-labelledby="cmdk-title">
  <div class="cmdk-head">
    <span id="cmdk-title" class="sr-only">전체 검색</span>
    <input id="cmdk-input" type="search" class="cmdk-input" placeholder="글 제목, 카테고리, 태그 검색..." autocomplete="off">
    <button type="button" id="cmdk-close" class="icon-btn" aria-label="검색 닫기">ESC</button>
  </div>
  <div id="cmdk-results" class="cmdk-results" role="listbox" aria-label="검색 결과"></div>
</dialog>
<dialog id="lightbox-dialog" class="lightbox-dialog" aria-label="이미지 확대 보기">
  <img id="lightbox-img" class="lightbox-img" src="" alt="확대 이미지">
  <div class="lightbox-bar">
    <button type="button" id="lightbox-close" class="icon-btn">닫기</button>
  </div>
</dialog>`;
}

function wrapPage({ headOpts, currentPath, bodyHtml, showProgress = false }) {
  return `<!doctype html>
<html lang="ko" data-theme="dark">
${renderHead(headOpts)}
<body>
${showProgress ? '<div id="read-progress" class="read-progress" aria-hidden="true"></div>' : ''}
${renderHeader(currentPath)}
<main id="main" class="site-main">
${bodyHtml}
</main>
${renderFooter()}
</body>
</html>\n`;
}

function writeOut(relPath, content) {
  const full = path.join(DIST, relPath);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, content, 'utf8');
}

function loadPosts() {
  const renderer = createMarkdownRenderer();
  const files = fs.readdirSync(POSTS_DIR).filter((f) => f.endsWith('.md')).sort();
  const posts = [];

  for (const file of files) {
    const raw = fs.readFileSync(path.join(POSTS_DIR, file), 'utf8');
    const { data, content } = matter(raw);
    const dateMatch = file.match(/^(\d{4}-\d{2}-\d{2})-/);
    const date = dateMatch ? dateMatch[1] : formatDateOnly(data.date, '2020-01-01');
    const lastModified = formatDateOnly(data.last_modified_at, date);
    const categories = Array.isArray(data.categories)
      ? data.categories.map(String)
      : data.categories
        ? [String(data.categories)]
        : ['General'];
    const tags = Array.isArray(data.tags)
      ? data.tags.map(String)
      : data.tags
        ? [String(data.tags)]
        : [];
    const permalink = buildPermalink(file, categories);
    const { html, toc } = renderer.render(content);
    const readingMin = estimateReadingMinutes(content);
    const teaser = data.header?.teaser || null;
    const excerpt = data.excerpt
      ? String(data.excerpt).trim()
      : content
          .replace(/```[\s\S]*?```/g, ' ')
          .replace(/!\[[^\]]*\]\([^)]+\)/g, ' ')
          .replace(/[#>*_`|]/g, ' ')
          .replace(/\s+/g, ' ')
          .trim()
          .slice(0, 140);

    posts.push({
      file,
      title: String(data.title || file).trim(),
      date,
      lastModified,
      categories,
      tags,
      permalink,
      teaser,
      excerpt,
      sticky: Boolean(data.sticky),
      readingMin,
      html,
      toc,
    });
  }

  posts.sort((a, b) => b.date.localeCompare(a.date) || b.file.localeCompare(a.file));
  return posts;
}

function renderHomePage(posts, liveSync, portfolioData, assets) {
  const aw = liveSync.aiWeekly;
  const catCounts = new Map();
  for (const p of posts) {
    for (const c of p.categories) catCounts.set(c, (catCounts.get(c) || 0) + 1);
  }
  const topCats = [...catCounts.entries()].sort((a, b) => b[1] - a[1]);

  const projectCards = portfolioData.projects
    .map((proj) => {
      const metaLine =
        proj.id === 'ai-weekly'
          ? `커밋 ${aw.commitsTotal}+ · 활성 ${aw.stars.activeCount} OSS · ${aw.benchmarks.modelsCount}모델`
          : proj.id === 'bmad-2d-monitor'
            ? 'Konva.js 60FPS · pgvector 벡터 검색'
            : 'Oracle · PG 이관 · SpotBugs 6건 패치';
      const primaryLink = proj.links[0];
      return `<article class="project-card">
        <div>
          <h3 class="project-card-title">${escapeHtml(proj.title)}</h3>
          <p class="project-card-desc">${escapeHtml(proj.summary)}</p>
          <div class="project-card-meta">${escapeHtml(metaLine)}</div>
        </div>
        <div class="tag-row">
          ${proj.stacks.slice(0, 4).map((s) => `<span class="tag">${escapeHtml(s)}</span>`).join('')}
        </div>
        <a href="${escapeHtml(primaryLink.url)}" class="section-link"${primaryLink.external ? ' target="_blank" rel="noopener noreferrer"' : ''}>${escapeHtml(primaryLink.label)}${primaryLink.external ? ' ↗' : ''}</a>
      </article>`;
    })
    .join('\n');

  const postCards = posts
    .map((p) => {
      const thumbSrc = p.teaser || '/assets/images/desk.jpg';
      const webpCandidate =
        thumbSrc.startsWith('/assets/images/ai-weekly/') || thumbSrc.startsWith('/assets/images/weekly-seoul/')
          ? thumbSrc.replace(/\.png$/i, '.webp')
          : null;
      const thumbHtml = webpCandidate
        ? `<picture><source srcset="${escapeHtml(webpCandidate)}" type="image/webp"><img class="post-card-thumb" src="${escapeHtml(thumbSrc)}" alt="${escapeHtml(p.title)}" loading="lazy" decoding="async"></picture>`
        : `<img class="post-card-thumb" src="${escapeHtml(thumbSrc)}" alt="${escapeHtml(p.title)}" loading="lazy" decoding="async">`;

      return `<article class="post-card" data-cats="${escapeHtml(p.categories.join('|'))}" data-date="${escapeHtml(p.date)}" data-sticky="${p.sticky}">
        <a href="${escapeHtml(p.permalink)}">
          ${thumbHtml}
          <div class="post-card-body">
            <div class="post-card-meta">
              <span class="post-card-cat">${escapeHtml(p.categories[0] || '')}</span>
              <span class="tabular-nums">${escapeHtml(p.date)}</span>
            </div>
            <h3 class="post-card-title">${escapeHtml(p.title)}</h3>
            <p class="post-card-excerpt">${escapeHtml(p.excerpt)}</p>
            <div class="post-card-foot">${p.readingMin}분 읽기${p.sticky ? ' · 대표 글' : ''}</div>
          </div>
        </a>
      </article>`;
    })
    .join('\n');

  const bodyHtml = `<div class="container">
  <section class="hero">
    <div>
      <h1 class="hero-title">장애를 격리하는 백엔드와<br>실측 데이터 시스템을 기록합니다.</h1>
      <p class="hero-lead">9년 차 시니어 백엔드·프로덕트 엔지니어 이동옥의 기술 노트. MySQL 실행계획 튜닝, Redis NoOp 폴백, 멀티테넌트 인가 보안, 그리고 운영비 0원 AI 파이프라인 구축기를 담았습니다.</p>
      <div class="hero-actions">
        <a href="/portfolio/" class="btn btn-primary">포트폴리오 보기</a>
        <a href="${GITHUB_PROFILE_URL}" class="btn btn-github" target="_blank" rel="noopener noreferrer">${GITHUB_ICON_SVG}<span>GitHub @ldk-hub ↗</span></a>
        <a href="/about/" class="btn btn-secondary">경력 · 소개</a>
        <a href="https://ldk-hub.github.io/ai-weekly/" class="btn btn-secondary" target="_blank" rel="noopener noreferrer">AI위클리 ↗</a>
      </div>
      <div class="hero-facts">
        <span>실무 경력 <strong>9년</strong> (4개사)</span>
        <span>기술 아티클 <strong>${posts.length}편</strong></span>
        <span>최근 동기화 <strong>${escapeHtml(liveSync.syncedDate)}</strong></span>
      </div>
    </div>
    <aside class="hero-spotlight" aria-label="AI위클리 라이브 지표">
      <div class="spotlight-head">
        <picture>
          <source srcset="/assets/images/profile.webp" type="image/webp">
          <img class="avatar" src="/assets/images/profile.png" alt="이동옥 프로필" width="52" height="52">
        </picture>
        <div>
          <div class="spotlight-name">이동옥 · ldk-hub</div>
          <div class="spotlight-role">Senior Backend &amp; AI Systems</div>
        </div>
      </div>
      <div class="spotlight-metric">
        <div class="spotlight-metric-val">${aw.commitsTotal}+ commits</div>
        <div class="spotlight-metric-label">AI위클리 단독 재설계·운영 (월 운영비 0원)</div>
      </div>
      <div class="spotlight-rows">
        <div class="spotlight-row"><span>스타보드 추적</span><strong data-live-stars>${aw.stars.activeCount} / ${aw.stars.metaTotal}</strong></div>
        <div class="spotlight-row"><span>벤치마크 콕핏</span><strong data-live-models>${aw.benchmarks.modelsCount}모델 · ${aw.benchmarks.sourcesCount}출처</strong></div>
        <div class="spotlight-row"><span>뉴스 · 소셜</span><strong>${aw.news.sourcesCount}매체 · 누적 ${aw.news.archiveTotal + aw.social.archiveTotal}건</strong></div>
      </div>
    </aside>
  </section>

  <section class="section" aria-labelledby="projects-heading">
    <div class="section-head">
      <h2 id="projects-heading" class="section-title">대표 프로젝트</h2>
      <a href="/portfolio/" class="section-link">전체 아키텍처 보기</a>
    </div>
    <div class="project-grid">
      ${projectCards}
    </div>
  </section>

  <section class="section" aria-labelledby="posts-heading">
    <div class="section-head">
      <h2 id="posts-heading" class="section-title">전체 아티클</h2>
      <span id="post-count" class="mono" style="font-size:0.8125rem;color:var(--text-muted)">${posts.length}편</span>
    </div>
    <div class="filter-bar">
      <div class="chip-group" role="group" aria-label="카테고리 필터">
        <button type="button" class="chip" data-filter-cat="all" aria-pressed="true">전체 (${posts.length})</button>
        ${topCats.map(([c, cnt]) => `<button type="button" class="chip" data-filter-cat="${escapeHtml(c)}" aria-pressed="false">${escapeHtml(c)} (${cnt})</button>`).join('')}
      </div>
      <select id="post-sort" class="sort-select" aria-label="정렬 기준">
        <option value="featured">대표글 우선</option>
        <option value="newest">최신순</option>
        <option value="oldest">오래된순</option>
      </select>
    </div>
    <div id="post-grid" class="post-grid">
      ${postCards}
    </div>
  </section>
</div>`;

  return wrapPage({
    headOpts: {
      title: SITE_NAME,
      description: SITE_DESC,
      canonicalPath: '/',
      assets,
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: SITE_NAME,
        url: SITE_URL,
        description: SITE_DESC,
        author: { '@type': 'Person', name: '이동옥', url: `${SITE_URL}/about/` },
      },
    },
    currentPath: '/',
    bodyHtml,
  });
}

function renderPortfolioPage(portfolioData, liveSync, assets) {
  const aw = liveSync.aiWeekly;
  const projectsHtml = portfolioData.projects
    .map((proj) => {
      const archId = `${proj.id}-arch`;
      const adrId = `${proj.id}-adr`;
      const galId = `${proj.id}-gal`;

      const linksHtml = proj.links
        .map(
          (l) =>
            `<a href="${escapeHtml(l.url)}" class="btn ${l.primary ? 'btn-primary' : 'btn-secondary'}"${l.external ? ' target="_blank" rel="noopener noreferrer"' : ''}>${escapeHtml(l.label)}${l.external ? ' ↗' : ''}</a>`
        )
        .join('');

      const archRows = proj.architecture
        .map(
          (a) =>
            `<div class="arch-layer"><div class="arch-layer-name">${escapeHtml(a.layer)}</div><div class="arch-layer-desc">${escapeHtml(a.detail)}</div></div>`
        )
        .join('');

      const adrRows = proj.adrs
        .map(
          (a) =>
            `<tr><td><strong>${escapeHtml(a.decision)}</strong></td><td>${escapeHtml(a.reason)}</td><td>${escapeHtml(a.effect)}</td></tr>`
        )
        .join('');

      const galItems = proj.gallery
        .map((g) => {
          const media = g.webp
            ? `<picture><source srcset="${escapeHtml(g.webp)}" type="image/webp"><img src="${escapeHtml(g.src)}" alt="${escapeHtml(g.alt)}" loading="lazy" decoding="async"></picture>`
            : `<img src="${escapeHtml(g.src)}" alt="${escapeHtml(g.alt)}" loading="lazy" decoding="async">`;
          return `<figure class="pf-shot">${media}<figcaption class="pf-shot-label">${escapeHtml(g.label)}</figcaption></figure>`;
        })
        .join('');

      const liveRisingHtml =
        proj.id === 'ai-weekly' && Array.isArray(aw.stars.topRising) && aw.stars.topRising.length > 0
          ? `<div style="margin-top:var(--space-5)">
              <h3 style="font-size:var(--text-md);margin-bottom:var(--space-3)">최근 7일 급상승 오픈소스 스냅샷 (${escapeHtml(aw.stars.updatedDate)})</h3>
              <div class="rising-list">
                ${aw.stars.topRising
                  .map(
                    (r) =>
                      `<a class="rising-item" href="${escapeHtml(r.url)}" target="_blank" rel="noopener noreferrer">
                        <span class="rising-repo">${escapeHtml(r.repo)}</span>
                        <span class="rising-stats">★ ${r.stars.toLocaleString('en-US')} (+${r.delta7d.toLocaleString('en-US')}/7d) ↗</span>
                      </a>`
                  )
                  .join('')}
              </div>
            </div>`
          : '';

      return `<article id="${escapeHtml(proj.id)}" class="pf-project">
        <div class="pf-project-head">
          <div>
            <h2 class="pf-project-title">${escapeHtml(proj.title)}</h2>
            <div class="pf-project-meta">${escapeHtml(proj.period)} · ${escapeHtml(proj.role)}</div>
          </div>
          <div class="tag-row">
            ${proj.stacks.map((s) => `<span class="tag">${escapeHtml(s)}</span>`).join('')}
          </div>
        </div>
        <p class="pf-project-summary">${escapeHtml(proj.summary)}</p>
        <div class="pf-actions">${linksHtml}</div>

        <div class="pf-tabs" role="tablist" aria-label="${escapeHtml(proj.title)} 상세 보기">
          <button type="button" class="pf-tab" role="tab" aria-selected="true" aria-controls="${archId}" id="tab-${archId}">아키텍처</button>
          <button type="button" class="pf-tab" role="tab" aria-selected="false" aria-controls="${adrId}" id="tab-${adrId}" tabindex="-1">핵심 ADR</button>
          <button type="button" class="pf-tab" role="tab" aria-selected="false" aria-controls="${galId}" id="tab-${galId}" tabindex="-1">화면 갤러리</button>
        </div>

        <div id="${archId}" class="pf-panel" role="tabpanel" aria-labelledby="tab-${archId}">
          <div class="arch-layers">${archRows}</div>
          ${liveRisingHtml}
        </div>
        <div id="${adrId}" class="pf-panel" role="tabpanel" aria-labelledby="tab-${adrId}" hidden>
          <div class="adr-table-wrap">
            <table class="adr-table">
              <thead><tr><th>설계 결정</th><th>채택 배경</th><th>달성 효과</th></tr></thead>
              <tbody>${adrRows}</tbody>
            </table>
          </div>
        </div>
        <div id="${galId}" class="pf-panel" role="tabpanel" aria-labelledby="tab-${galId}" hidden>
          <div class="pf-gallery${proj.galleryCols === 2 ? ' pf-gallery--two' : ''}">${galItems}</div>
        </div>
      </article>`;
    })
    .join('\n');

  const starCardsHtml = portfolioData.starCases
    .map(
      (sc) => `<article class="star-card" data-domain="${escapeHtml(sc.domain)}">
        <div class="star-head">
          <span>${escapeHtml(sc.domainLabel)}</span>
          <span class="mono" style="color:var(--text-muted)">${escapeHtml(sc.project)}</span>
        </div>
        <h3 class="star-title">${escapeHtml(sc.title)}</h3>
        <p class="star-row"><strong>문제</strong> ${escapeHtml(sc.problem)}</p>
        <p class="star-row"><strong>해결</strong> ${escapeHtml(sc.action)}</p>
        <p class="star-row"><strong>결과</strong> ${escapeHtml(sc.impact)}</p>
      </article>`
    )
    .join('\n');

  const bodyHtml = `<div class="container">
  <section class="pf-hero">
    <h1 class="pf-hero-title">장애를 격리하는 백엔드와<br>검증 가능한 AI 데이터 시스템을 설계합니다.</h1>
    <p class="pf-hero-lead">${escapeHtml(portfolioData.hero.lead)}</p>
    <div class="pf-highlight-bar">
      <span>실무 <strong>9년</strong> (NHN DATA · 코스콤 · LG D&amp;O · 한국상조공제조합)</span>
      <span>개발 실측 <strong>7~9s -> 0.3s</strong> (NoOp 폴백)</span>
      <span>DB 스캔 <strong>1/30 축소</strong></span>
      <span>AI위클리 <strong>${aw.commitsTotal}+커밋 · ${aw.stars.activeCount} 활성 OSS</strong></span>
    </div>
    <div class="pf-actions">
      <a href="https://ldk-hub.github.io/ai-weekly/" class="btn btn-primary" target="_blank" rel="noopener noreferrer">AI위클리 라이브 ↗</a>
      <a href="${GITHUB_PROFILE_URL}" class="btn btn-github" target="_blank" rel="noopener noreferrer">${GITHUB_ICON_SVG}<span>GitHub @ldk-hub ↗</span></a>
      <a href="/about/" class="btn btn-secondary">개발자 소개 · 경력</a>
      <a href="mailto:orm6711@gmail.com" class="btn btn-secondary">이메일 문의</a>
    </div>
  </section>

  <div class="telemetry-strip" aria-label="AI위클리 동기화 스냅샷">
    <div class="telemetry-items">
      <span>스타보드 원장 <strong>${aw.stars.ledgerDays}일 (${aw.stars.ledgerSizeMb}MB)</strong></span>
      <span>뉴스 누적 <strong>${aw.news.archiveDays}일 · ${aw.news.archiveTotal}건</strong></span>
      <span>소셜 누적 <strong>${aw.social.archiveDays}일 · ${aw.social.archiveTotal}건</strong></span>
      <span>벤치마크 <strong>${aw.benchmarks.servicesCount}서비스 · ${aw.benchmarks.modelsCount}모델</strong></span>
      <span>동기화 기준 <strong>${escapeHtml(liveSync.syncedDate)}</strong></span>
    </div>
    <a href="https://ldk-hub.github.io/ai-weekly/benchmarks" class="section-link" target="_blank" rel="noopener noreferrer">Benchmarks 2.0 ↗</a>
  </div>

  ${projectsHtml}

  <section class="section" aria-labelledby="star-heading">
    <div class="section-head">
      <h2 id="star-heading" class="section-title">핵심 문제 해결 사례 (STAR)</h2>
      <div class="chip-group" role="group" aria-label="도메인 필터">
        <button type="button" class="chip" data-star-filter="all" aria-pressed="true">전체</button>
        <button type="button" class="chip" data-star-filter="resilience" aria-pressed="false">장애 격리</button>
        <button type="button" class="chip" data-star-filter="database" aria-pressed="false">DB · 이관</button>
        <button type="button" class="chip" data-star-filter="security" aria-pressed="false">보안 · 정합성</button>
        <button type="button" class="chip" data-star-filter="pipeline" aria-pressed="false">파이프라인</button>
      </div>
    </div>
    <div id="star-grid" class="star-grid">
      ${starCardsHtml}
    </div>
  </section>
</div>`;

  return wrapPage({
    headOpts: {
      title: 'Technical Portfolio',
      description: '이동옥의 핵심 엔지니어링 프로젝트 3선(AI위클리 · bmad-2d-monitor · 실시간 관제 대시보드) 아키텍처, ADR, STAR 문제 해결 사례.',
      canonicalPath: '/portfolio/',
      assets,
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'ProfilePage',
        name: 'Technical Portfolio | LDK Devlog',
        url: `${SITE_URL}/portfolio/`,
        mainEntity: { '@type': 'Person', name: '이동옥', jobTitle: 'Senior Backend Engineer' },
      },
    },
    currentPath: '/portfolio/',
    bodyHtml,
  });
}

function renderAboutPage(aboutRaw, assets) {
  const { data, content } = matter(aboutRaw);
  const renderer = createMarkdownRenderer();
  const { html, toc } = renderer.render(content);
  const tocLinks = toc
    .map((item) => `<a href="#${escapeHtml(item.id)}" class="toc-link toc-link--h${item.depth}">${escapeHtml(item.text)}</a>`)
    .join('');

  const bodyHtml = `<div class="container">
  <div class="article-layout">
    <article id="article-body">
      <header class="article-head">
        <div class="article-meta">
          <span>이동옥 (Lee Dong-ok)</span>
          <span>Seoul, South Korea</span>
          <a href="mailto:orm6711@gmail.com">orm6711@gmail.com</a>
        </div>
        <h1 class="article-title">${escapeHtml(data.title || '개발자 소개')}</h1>
        <p class="article-excerpt">${escapeHtml(data.description || '')}</p>
        <div class="pf-actions no-print">
          <a href="/portfolio/" class="btn btn-primary">기술 포트폴리오</a>
          <a href="${GITHUB_PROFILE_URL}" class="btn btn-github" target="_blank" rel="noopener noreferrer">${GITHUB_ICON_SVG}<span>GitHub @ldk-hub ↗</span></a>
          <button type="button" class="btn btn-secondary" onclick="window.print()">이력서 인쇄</button>
        </div>
      </header>
      <div class="prose">${html}</div>
    </article>
    <aside class="toc-rail" aria-label="목차">
      <div class="toc-title">목차</div>
      <nav class="toc-list">${tocLinks}</nav>
    </aside>
  </div>
</div>`;

  return wrapPage({
    headOpts: {
      title: data.title || '개발자 소개',
      description: data.description || SITE_DESC,
      canonicalPath: '/about/',
      assets,
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'Person',
        name: '이동옥',
        alternateName: 'ldk-hub',
        jobTitle: 'Senior Backend Engineer',
        email: 'mailto:orm6711@gmail.com',
        url: `${SITE_URL}/about/`,
        sameAs: ['https://github.com/ldk-hub', 'https://ldk-hub.github.io/ai-weekly/'],
      },
    },
    currentPath: '/about/',
    bodyHtml,
  });
}

function renderPostPage(post, prevPost, nextPost, relatedPosts, assets) {
  const tocLinks = post.toc
    .map((item) => `<a href="#${escapeHtml(item.id)}" class="toc-link toc-link--h${item.depth}">${escapeHtml(item.text)}</a>`)
    .join('');

  const mobileToc =
    post.toc.length >= 2
      ? `<details class="toc-mobile"><summary>목차 (${post.toc.length})</summary><ul>${post.toc
          .map((item) => `<li><a href="#${escapeHtml(item.id)}" class="toc-link toc-link--h${item.depth}">${escapeHtml(item.text)}</a></li>`)
          .join('')}</ul></details>`
      : '';

  const navHtml =
    prevPost || nextPost
      ? `<nav class="post-nav" aria-label="이전 및 다음 글">
          ${prevPost ? `<a href="${escapeHtml(prevPost.permalink)}" class="post-nav-card"><div class="post-nav-label">이전 글</div><div class="post-nav-title">${escapeHtml(prevPost.title)}</div></a>` : '<div></div>'}
          ${nextPost ? `<a href="${escapeHtml(nextPost.permalink)}" class="post-nav-card"><div class="post-nav-label">다음 글</div><div class="post-nav-title">${escapeHtml(nextPost.title)}</div></a>` : '<div></div>'}
        </nav>`
      : '';

  const relatedHtml =
    relatedPosts.length > 0
      ? `<section class="related-section" aria-labelledby="related-heading">
          <h2 id="related-heading" class="section-title" style="margin-bottom:var(--space-4)">관련 글</h2>
          <div class="archive-list">
            ${relatedPosts
              .map(
                (r) => `<a href="${escapeHtml(r.permalink)}" class="archive-item">
                  <span class="archive-item-title">${escapeHtml(r.title)}</span>
                  <span class="archive-item-date">${escapeHtml(r.date)}</span>
                </a>`
              )
              .join('')}
          </div>
        </section>`
      : '';

  const bodyHtml = `<div class="container">
  <div class="${post.toc.length >= 2 ? 'article-layout' : 'article-layout article-layout--single'}">
    <article id="article-body">
      <header class="article-head">
        <div class="article-meta">
          <span class="post-card-cat">${escapeHtml(post.categories.join(' / '))}</span>
          <time datetime="${escapeHtml(post.date)}">${escapeHtml(post.date)}</time>
          ${post.lastModified !== post.date ? `<span>수정 ${escapeHtml(post.lastModified)}</span>` : ''}
          <span>${post.readingMin}분 읽기</span>
        </div>
        <h1 class="article-title">${escapeHtml(post.title)}</h1>
        ${post.excerpt ? `<p class="article-excerpt">${escapeHtml(post.excerpt)}</p>` : ''}
        ${post.tags.length ? `<div class="article-tags">${post.tags.map((t) => `<a href="/tags/#${escapeHtml(slugifySegment(t))}" class="tag">#${escapeHtml(t)}</a>`).join('')}</div>` : ''}
      </header>
      ${mobileToc}
      <div class="prose">${post.html}</div>
      <div class="feedback-cta">
        <p>오타, 기술 의견, 협업 제안은 이메일 또는 GitHub 저장소 이슈로 편하게 남겨주세요.</p>
        <div class="pf-actions" style="margin-top:0">
          <a href="${GITHUB_PROFILE_URL}" class="btn btn-github" target="_blank" rel="noopener noreferrer">${GITHUB_ICON_SVG}<span>GitHub @ldk-hub ↗</span></a>
          <a href="mailto:orm6711@gmail.com?subject=${encodeURIComponent(`[LDK Devlog] ${post.title}`)}" class="btn btn-secondary">이메일 보내기</a>
          <a href="https://github.com/ldk-hub/ldk-hub.github.io/issues" class="btn btn-secondary" target="_blank" rel="noopener noreferrer">GitHub 이슈 ↗</a>
        </div>
      </div>
      ${navHtml}
      ${relatedHtml}
    </article>
    ${post.toc.length >= 2 ? `<aside class="toc-rail" aria-label="목차"><div class="toc-title">목차</div><nav class="toc-list">${tocLinks}</nav></aside>` : ''}
  </div>
</div>`;

  return wrapPage({
    headOpts: {
      title: post.title,
      description: post.excerpt || post.title,
      canonicalPath: post.permalink,
      ogImage: post.teaser,
      assets,
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'BlogPosting',
        headline: post.title,
        description: post.excerpt,
        datePublished: post.date,
        dateModified: post.lastModified,
        author: { '@type': 'Person', name: '이동옥', url: `${SITE_URL}/about/` },
        mainEntityOfPage: `${SITE_URL}${post.permalink}`,
      },
    },
    currentPath: post.permalink,
    bodyHtml,
    showProgress: true,
  });
}

function renderTaxonomyPage({ kind, title, desc, map, canonicalPath, assets }) {
  const entries = [...map.entries()].sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]));
  const chips = entries
    .map(([name, list]) => `<a href="#${escapeHtml(slugifySegment(name))}" class="chip" style="display:inline-flex;align-items:center">${escapeHtml(name)} (${list.length})</a>`)
    .join('');
  const sections = entries
    .map(
      ([name, list]) => `<section id="${escapeHtml(slugifySegment(name))}" class="archive-section">
        <h2 class="section-title" style="margin-bottom:var(--space-4)">${kind === 'tag' ? '#' : ''}${escapeHtml(name)} (${list.length})</h2>
        <div class="archive-list">
          ${list
            .map(
              (p) => `<a href="${escapeHtml(p.permalink)}" class="archive-item">
                <span class="archive-item-title">${escapeHtml(p.title)}</span>
                <span class="archive-item-date">${escapeHtml(p.date)}</span>
              </a>`
            )
            .join('')}
        </div>
      </section>`
    )
    .join('\n');

  const bodyHtml = `<div class="container">
  <header class="page-head">
    <div class="page-head-row">
      <div>
        <h1 class="page-title">${escapeHtml(title)}</h1>
        <p class="page-desc">${escapeHtml(desc)}</p>
      </div>
      <a href="${GITHUB_PROFILE_URL}" class="btn btn-github" target="_blank" rel="noopener noreferrer">${GITHUB_ICON_SVG}<span>GitHub @ldk-hub ↗</span></a>
    </div>
    <div class="chip-group" style="margin-top:var(--space-5)">${chips}</div>
  </header>
  ${sections}
</div>`;

  return wrapPage({
    headOpts: {
      title,
      description: desc,
      canonicalPath,
      assets,
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: `${title} | ${SITE_NAME}`,
        url: `${SITE_URL}${canonicalPath}`,
      },
    },
    currentPath: canonicalPath,
    bodyHtml,
  });
}

function render404Page(assets) {
  const bodyHtml = `<div class="container" style="text-align:center;padding-block:var(--space-16)">
  <h1 class="page-title">페이지를 찾을 수 없습니다</h1>
  <p class="page-desc" style="margin-inline:auto">요청하신 주소가 이동되었거나 삭제되었습니다. 검색(⌘K)이나 홈에서 글을 찾아보세요.</p>
  <div class="pf-actions" style="justify-content:center">
    <a href="/" class="btn btn-primary">홈으로 돌아가기</a>
    <a href="${GITHUB_PROFILE_URL}" class="btn btn-github" target="_blank" rel="noopener noreferrer">${GITHUB_ICON_SVG}<span>GitHub @ldk-hub ↗</span></a>
    <a href="/portfolio/" class="btn btn-secondary">포트폴리오 보기</a>
  </div>
</div>`;

  return wrapPage({
    headOpts: {
      title: '404 Not Found',
      description: '페이지를 찾을 수 없습니다.',
      canonicalPath: '/404.html',
      assets,
      noindex: true,
    },
    currentPath: '/404.html',
    bodyHtml,
  });
}

function renderFeedXml(posts) {
  const latest = posts[0]?.lastModified || new Date().toISOString().slice(0, 10);
  const entries = posts
    .slice(0, 20)
    .map(
      (p) => `  <entry>
    <title>${escapeHtml(p.title)}</title>
    <link href="${SITE_URL}${escapeHtml(p.permalink)}" />
    <id>${SITE_URL}${escapeHtml(p.permalink)}</id>
    <updated>${p.lastModified}T00:00:00+09:00</updated>
    <summary>${escapeHtml(p.excerpt)}</summary>
  </entry>`
    )
    .join('\n');

  return `<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <title>${SITE_NAME}</title>
  <subtitle>${escapeHtml(SITE_DESC)}</subtitle>
  <link href="${SITE_URL}/feed.xml" rel="self" />
  <link href="${SITE_URL}/" />
  <id>${SITE_URL}/</id>
  <updated>${latest}T00:00:00+09:00</updated>
  <author><name>이동옥</name></author>
${entries}
</feed>\n`;
}

function renderSitemapXml(posts) {
  const staticUrls = ['/', '/portfolio/', '/about/', '/categories/', '/tags/'];
  const urls = [
    ...staticUrls.map((u) => ({ loc: `${SITE_URL}${u}`, lastmod: posts[0]?.lastModified || '2026-12-27' })),
    ...posts.map((p) => ({ loc: `${SITE_URL}${p.permalink}`, lastmod: p.lastModified })),
  ];
  const body = urls
    .map((u) => `  <url><loc>${escapeHtml(u.loc)}</loc><lastmod>${escapeHtml(u.lastmod)}</lastmod></url>`)
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${body}
</urlset>\n`;
}

function build() {
  const start = performance.now();
  const assets = loadAssetsFromManifest();
  const liveSync = JSON.parse(fs.readFileSync(LIVE_SYNC_PATH, 'utf8'));
  const portfolioData = JSON.parse(fs.readFileSync(path.join(CONTENT_DIR, 'portfolio.json'), 'utf8'));
  const aboutRaw = fs.readFileSync(path.join(CONTENT_DIR, 'about.md'), 'utf8');
  const posts = loadPosts();

  // 1. 홈, 포트폴리오, 소개, 404
  writeOut('index.html', renderHomePage(posts, liveSync, portfolioData, assets));
  writeOut('portfolio/index.html', renderPortfolioPage(portfolioData, liveSync, assets));
  writeOut('about/index.html', renderAboutPage(aboutRaw, assets));
  writeOut('404.html', render404Page(assets));

  // 2. 카테고리 · 태그
  const catMap = new Map();
  const tagMap = new Map();
  for (const p of posts) {
    for (const c of p.categories) {
      if (!catMap.has(c)) catMap.set(c, []);
      catMap.get(c).push(p);
    }
    for (const t of p.tags) {
      if (!tagMap.has(t)) tagMap.set(t, []);
      tagMap.get(t).push(p);
    }
  }
  writeOut(
    'categories/index.html',
    renderTaxonomyPage({
      kind: 'category',
      title: '카테고리',
      desc: `총 ${catMap.size}개 카테고리 · ${posts.length}편의 기술 아티클`,
      map: catMap,
      canonicalPath: '/categories/',
      assets,
    })
  );
  writeOut(
    'tags/index.html',
    renderTaxonomyPage({
      kind: 'tag',
      title: '태그',
      desc: `총 ${tagMap.size}개 태그로 분류된 아카이브`,
      map: tagMap,
      canonicalPath: '/tags/',
      assets,
    })
  );

  // 3. 포스트 30편
  for (let i = 0; i < posts.length; i++) {
    const p = posts[i];
    const nextPost = i > 0 ? posts[i - 1] : null;
    const prevPost = i < posts.length - 1 ? posts[i + 1] : null;
    const related = posts
      .filter((other) => other.permalink !== p.permalink)
      .map((other) => {
        const sharedCats = other.categories.filter((c) => p.categories.includes(c)).length;
        const sharedTags = other.tags.filter((t) => p.tags.includes(t)).length;
        return { post: other, score: sharedCats * 2 + sharedTags };
      })
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score || b.post.date.localeCompare(a.post.date))
      .slice(0, 4)
      .map((x) => x.post);

    const outRel = `${p.permalink.replace(/^\/+/, '')}index.html`;
    writeOut(outRel, renderPostPage(p, prevPost, nextPost, related, assets));
  }

  // 4. 레거시 공백 파일명 리다이렉트 (2020-05-27-MSA project.md -> msa-project)
  const redirectHtml = (target) =>
    `<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta http-equiv="refresh" content="0; url=${target}"><link rel="canonical" href="${SITE_URL}${target}"><title>Redirecting...</title></head><body><a href="${target}">이동하기</a></body></html>\n`;
  writeOut('architecture/MSA project/index.html', redirectHtml('/architecture/msa-project/'));
  writeOut('architecture/MSA-project/index.html', redirectHtml('/architecture/msa-project/'));

  // 5. 검색 인덱스
  const searchIndex = [
    {
      title: 'Technical Portfolio',
      url: '/portfolio/',
      kind: '포트폴리오',
      excerpt: 'AI위클리, bmad-2d-monitor, 실시간 관제 대시보드 아키텍처 및 STAR 사례',
      categories: ['Portfolio'],
      tags: ['포트폴리오', '아키텍처'],
    },
    {
      title: '개발자 소개 (이동옥)',
      url: '/about/',
      kind: '소개',
      excerpt: '9년 차 시니어 백엔드·프로덕트 엔지니어 경력 및 핵심 기술 스택',
      categories: ['About'],
      tags: ['경력', '이력서'],
    },
    ...posts.map((p) => ({
      title: p.title,
      url: p.permalink,
      date: p.date,
      kind: p.categories[0] || '포스트',
      excerpt: p.excerpt,
      categories: p.categories,
      tags: p.tags,
    })),
  ];
  writeOut('search-index.json', JSON.stringify(searchIndex));

  // 6. RSS, Sitemap, robots.txt, .nojekyll
  writeOut('feed.xml', renderFeedXml(posts));
  writeOut('sitemap.xml', renderSitemapXml(posts));
  writeOut('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${SITE_URL}/sitemap.xml\n`);
  writeOut('.nojekyll', '');

  const elapsed = ((performance.now() - start) / 1000).toFixed(2);
  console.log(`[build-ssg] OK (${elapsed}s) — posts=${posts.length} categories=${catMap.size} tags=${tagMap.size}`);
}

const isCli = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isCli) {
  build();
}
