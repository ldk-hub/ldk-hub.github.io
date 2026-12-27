import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildPermalink,
  preprocessMarkdown,
  createMarkdownRenderer,
  BANNED_TERMS,
} from './build-ssg.mjs';
import { computeStarsMetrics, computeBenchmarksMetrics } from './sync-data.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

test('buildPermalink preserves legacy Jekyll URLs including Korean category', () => {
  assert.equal(
    buildPermalink('2026-07-25-ai-weekly-review.md', ['Project', 'AI']),
    '/project/ai/ai-weekly-review/'
  );
  assert.equal(
    buildPermalink('2026-04-12-bmad-ai-monitor-system.md', ['Project', 'AI']),
    '/project/ai/bmad-ai-monitor-system/'
  );
  assert.equal(
    buildPermalink('2025-06-30-realtime_system.md', ['대시보드']),
    '/대시보드/realtime_system/'
  );
  assert.equal(
    buildPermalink('2025-02-28-redis_study.md', ['Backend']),
    '/backend/redis_study/'
  );
  assert.equal(
    buildPermalink('2020-05-27-msa-project.md', ['Architecture']),
    '/architecture/msa-project/'
  );
});

test('preprocessMarkdown strips Kramdown attributes, dead hit counter wrappers, and escapes bare script tags', () => {
  const input = [
    '[![Hits](https://hits.seeyoufarm.com/api/count/incr/badge.svg?url=x)](https://hits.seeyoufarm.com)',
    '[![HitCount](http://hits.dwyl.io/test.svg)](http://hits.dwyl.io/test/)',
    '![img](https://example.com/a.png){:width="40%" height="40%"}',
    '1. <script setup >',
    '## 다음 헤딩',
    '```vue',
    '<script setup lang="ts">',
    '```',
  ].join('\n');
  const out = preprocessMarkdown(input);
  assert.equal(out.includes('hits.seeyoufarm.com'), false);
  assert.equal(out.includes('hits.dwyl.io'), false);
  assert.equal(out.includes('{:width'), false);
  assert.equal(out.includes('https://example.com/a.png'), true);
  assert.ok(out.includes('`<script setup >`'));
  assert.ok(out.includes('```vue\n<script setup lang="ts">\n```'));

  const renderer = createMarkdownRenderer();
  const rendered = renderer.render(input);
  assert.ok(rendered.toc.some((t) => t.text === '다음 헤딩'));
});

test('markdown renderer extracts TOC and emits code copy wrapper', () => {
  const renderer = createMarkdownRenderer();
  const md = '## 설계 원칙\n\n### 캐시 폴백\n\n```javascript\nconst a = 1;\n```';
  const { html, toc } = renderer.render(md);
  assert.equal(toc.length, 2);
  assert.equal(toc[0].depth, 2);
  assert.equal(toc[1].depth, 3);
  assert.ok(html.includes('class="code-copy"'));
  assert.ok(html.includes('language-javascript'));
});

test('computeStarsMetrics separates active, dormant, and gone repos and computes velocity', () => {
  const summary = {
    updated_date: '2026-12-26',
    meta: {
      repos: {
        'a/active': { dormant: false, gone: false },
        'b/dormant': { dormant: true, gone: false },
        'c/gone': { dormant: false, gone: true },
      },
    },
  };
  const ledger = {
    'a/active': [
      { date: '2026-12-19', stars: 1000 },
      { date: '2026-12-26', stars: 1140 },
    ],
    'b/dormant': [{ date: '2026-12-26', stars: 500 }],
    'c/gone': [{ date: '2026-12-26', stars: 10 }],
  };
  const res = computeStarsMetrics(summary, ledger);
  assert.equal(res.metaTotal, 3);
  assert.equal(res.activeCount, 1);
  assert.equal(res.dormantCount, 1);
  assert.equal(res.goneCount, 1);
  assert.equal(res.risingCount, 1);
  assert.equal(res.topRising[0].delta7d, 140);
});

test('computeBenchmarksMetrics parses model_benchmarks and market_shares schema', () => {
  const res = computeBenchmarksMetrics({
    updated_at: '2026-12-26T10:00:00Z',
    sources: [{ name: 'a' }, { name: 'b' }],
    market_shares: [{ name: 'ChatGPT', share_pct: 33.47, color: '#10a37f' }],
    model_benchmarks: [
      { model: 'Model A', provider: 'Lab A', composite_score: 93.9, coding_composite_score: 94.8, arena_elo: 1494, pricing_in_1m: 4, pricing_out_1m: 20 },
    ],
  });
  assert.equal(res.modelsCount, 1);
  assert.equal(res.servicesCount, 1);
  assert.equal(res.sourcesCount, 2);
  assert.equal(res.topModels[0].name, 'Model A');
  assert.equal(res.topShares[0].share, 33.47);
});

test('SSOT files contain zero banned hallucination terms', () => {
  const files = [
    path.join(ROOT, 'content', 'about.md'),
    path.join(ROOT, 'content', 'portfolio.json'),
    path.join(ROOT, '_posts', '2026-07-25-ai-weekly-review.md'),
    path.join(ROOT, 'README.md'),
  ];
  for (const file of files) {
    const txt = fs.readFileSync(file, 'utf8');
    const hits = BANNED_TERMS.filter((term) => txt.includes(term));
    assert.deepEqual(hits, [], `금지어 발견 (${path.basename(file)}): ${hits.join(', ')}`);
  }
});
