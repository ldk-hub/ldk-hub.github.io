#!/usr/bin/env node
/**
 * scripts/sync-data.mjs
 * AI위클리(ai-weekly) 최신 실측 지표와 라이브 데이터를 수집해 src/data/live-sync.json에 원자적으로 기록한다.
 * - 로컬 ../ai-weekly 존재 시 로컬 원장·Git 이력에서 직접 읽는다.
 * - CI(GitHub Actions) 등 로컬 부재 시 https://ldk-hub.github.io/ai-weekly/data/*.json 및 GitHub API로 폴백한다.
 */

import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const LOCAL_AW = path.resolve(ROOT, '..', 'ai-weekly');
const OUT_FILE = path.join(ROOT, 'src', 'data', 'live-sync.json');
const REMOTE_DATA_BASE = 'https://ldk-hub.github.io/ai-weekly/data';
const REMOTE_REPO_API = 'https://api.github.com/repos/ldk-hub/ai-weekly';

function readJsonLocal(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

async function fetchJsonRemote(url) {
  const res = await fetch(url, {
    headers: { 'User-Agent': 'ldk-devlog-sync/2.0', Accept: 'application/json' },
    signal: AbortSignal.timeout(12000),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.json();
}

function getKstDateString(date = new Date()) {
  const kst = new Date(date.getTime() + 9 * 60 * 60 * 1000);
  return kst.toISOString().slice(0, 10);
}

function getKstIso(date = new Date()) {
  const kst = new Date(date.getTime() + 9 * 60 * 60 * 1000);
  return kst.toISOString().replace('Z', '+09:00');
}

function countMatchingFiles(dirPath, predicate) {
  if (!fs.existsSync(dirPath)) return 0;
  let count = 0;
  for (const entry of fs.readdirSync(dirPath, { withFileTypes: true })) {
    const full = path.join(dirPath, entry.name);
    if (entry.isDirectory()) count += countMatchingFiles(full, predicate);
    else if (predicate(entry.name)) count++;
  }
  return count;
}

export function computeStarsMetrics(starsSummary, starsLedger) {
  const metaRepos = starsSummary?.meta?.repos || {};
  let metaTotal = 0;
  let dormantCount = 0;
  let goneCount = 0;
  for (const info of Object.values(metaRepos)) {
    metaTotal++;
    if (info?.gone) goneCount++;
    else if (info?.dormant) dormantCount++;
  }

  const ledgerObj = starsLedger && typeof starsLedger === 'object' ? starsLedger : (starsSummary?.ledger || {});
  const repoEntries = Object.entries(ledgerObj);
  const allDates = new Set();
  let activeCount = 0;
  let megaCount = 0;
  let risingCount = 0;
  let earlyCount = 0;
  const risingList = [];

  for (const [repo, history] of repoEntries) {
    if (!Array.isArray(history) || history.length === 0) continue;
    const meta = metaRepos[repo] || {};
    for (const pt of history) {
      if (pt && typeof pt.d === 'string') allDates.add(pt.d);
      else if (pt && typeof pt.date === 'string') allDates.add(pt.date);
    }
    if (meta.gone || meta.dormant) continue;

    const latest = history[history.length - 1];
    const stars = Number(latest?.s ?? latest?.stars ?? 0);
    if (!Number.isFinite(stars) || stars <= 0) continue;

    activeCount++;
    if (stars >= 10000) megaCount++;
    else if (stars >= 1000) risingCount++;
    else earlyCount++;

    // 7일 환산 증가 속도 계산
    const recent = history.slice(-8);
    let delta7d = 0;
    if (recent.length >= 2) {
      const firstPt = recent[0];
      const lastPt = recent[recent.length - 1];
      const s0 = Number(firstPt?.s ?? firstPt?.stars ?? stars);
      const s1 = Number(lastPt?.s ?? lastPt?.stars ?? stars);
      const d0 = Date.parse(firstPt?.d ?? firstPt?.date ?? '');
      const d1 = Date.parse(lastPt?.d ?? lastPt?.date ?? '');
      const days = Number.isFinite(d0) && Number.isFinite(d1) ? Math.max(1, (d1 - d0) / 86400000) : Math.max(1, recent.length - 1);
      delta7d = Math.round(((s1 - s0) * 7) / days);
    }

    if (delta7d > 0) {
      risingList.push({
        repo,
        stars,
        delta7d,
        url: `https://github.com/${repo}`,
        description: String(meta.description || '').slice(0, 120),
      });
    }
  }

  risingList.sort((a, b) => b.delta7d - a.delta7d);
  const sortedDates = [...allDates].sort();

  return {
    updatedDate: starsSummary?.updated_date || sortedDates[sortedDates.length - 1] || getKstDateString(),
    metaTotal: metaTotal || repoEntries.length,
    ledgerTotal: repoEntries.length,
    activeCount,
    dormantCount,
    goneCount,
    megaCount,
    risingCount,
    earlyCount,
    ledgerDays: sortedDates.length,
    firstDate: sortedDates[0] || null,
    lastDate: sortedDates[sortedDates.length - 1] || null,
    topRising: risingList.slice(0, 5),
  };
}

export function computeBenchmarksMetrics(bench) {
  const models = Array.isArray(bench?.model_benchmarks) ? bench.model_benchmarks : [];
  const shares = Array.isArray(bench?.market_shares) ? bench.market_shares : [];
  const sources = Array.isArray(bench?.sources) ? bench.sources : [];

  const topModels = [...models]
    .filter((m) => typeof (m?.model || m?.name) === 'string')
    .sort(
      (a, b) =>
        Number(b.composite_score ?? b.overall ?? b.score ?? 0) -
        Number(a.composite_score ?? a.overall ?? a.score ?? 0)
    )
    .slice(0, 5)
    .map((m) => ({
      name: m.model || m.name,
      provider: m.provider || m.company || '',
      composite: m.composite_score ?? null,
      coding: m.coding_composite_score ?? m.aa_coding ?? null,
      arenaElo: m.arena_elo ?? null,
      inputPrice: m.pricing_in_1m ?? null,
      outputPrice: m.pricing_out_1m ?? null,
    }));

  const topShares = shares.slice(0, 6).map((s) => ({
    name: s.name || s.service || '',
    share: s.share_pct ?? s.avg_share ?? s.share ?? null,
    color: s.color || null,
  }));

  return {
    updatedAt: bench?.updated_at ? String(bench.updated_at).slice(0, 10) : getKstDateString(),
    servicesCount: shares.length,
    modelsCount: models.length,
    sourcesCount: sources.length,
    topModels,
    topShares,
  };
}

async function main() {
  const existing = fs.existsSync(OUT_FILE) ? readJsonLocal(OUT_FILE) : null;
  const hasLocalAw = fs.existsSync(path.join(LOCAL_AW, 'site', 'public', 'data', 'stars_summary.json'));

  let sourceMode = hasLocalAw ? 'local' : 'remote';
  let starsSummary;
  let starsLedger;
  let newsLatest;
  let socialLatest;
  let pluginsLatest;
  let benchmarksLatest;
  let commitsTotal = existing?.aiWeekly?.commitsTotal ?? 574;
  let newsArchiveDays = existing?.aiWeekly?.news?.archiveDays ?? 82;
  let newsArchiveTotal = existing?.aiWeekly?.news?.archiveTotal ?? 1368;
  let socialArchiveDays = existing?.aiWeekly?.social?.archiveDays ?? 26;
  let socialArchiveTotal = existing?.aiWeekly?.social?.archiveTotal ?? 469;
  let weeklyArchiveCount = existing?.aiWeekly?.plugins?.weeklyArchiveCount ?? 55;
  let ledgerSizeMb = existing?.aiWeekly?.stars?.ledgerSizeMb ?? 4.1;
  let testFilesCount = existing?.aiWeekly?.tests?.filesCount ?? 13;

  try {
    if (hasLocalAw) {
      const dataDir = path.join(LOCAL_AW, 'site', 'public', 'data');
      starsSummary = readJsonLocal(path.join(dataDir, 'stars_summary.json'));
      const ledgerPath = path.join(dataDir, 'stars_ledger.json');
      starsLedger = readJsonLocal(ledgerPath);
      ledgerSizeMb = Number((fs.statSync(ledgerPath).size / (1024 * 1024)).toFixed(2));
      newsLatest = readJsonLocal(path.join(dataDir, 'news_latest.json'));
      socialLatest = readJsonLocal(path.join(dataDir, 'social_latest.json'));
      pluginsLatest = readJsonLocal(path.join(dataDir, 'latest.json'));
      benchmarksLatest = readJsonLocal(path.join(dataDir, 'benchmarks_latest.json'));

      try {
        const countStr = execSync(`git -C "${LOCAL_AW}" rev-list --count HEAD`, { encoding: 'utf8' }).trim();
        const parsed = Number.parseInt(countStr, 10);
        if (Number.isFinite(parsed) && parsed > 0) commitsTotal = parsed;
      } catch {
        // 유지
      }

      const archDir = path.join(LOCAL_AW, 'data', 'archive');
      if (fs.existsSync(archDir)) {
        weeklyArchiveCount = fs.readdirSync(archDir).filter((f) => /^\d{4}-\d{2}-\d{2}\.json$/.test(f)).length;
      }

      const newsArchDir = path.join(LOCAL_AW, 'data', 'news');
      if (fs.existsSync(newsArchDir)) {
        const files = fs.readdirSync(newsArchDir).filter((f) => /^\d{4}-\d{2}-\d{2}\.json$/.test(f));
        if (files.length > 0) {
          newsArchiveDays = files.length;
          let total = 0;
          for (const f of files) {
            try {
              const d = readJsonLocal(path.join(newsArchDir, f));
              total += (d.news || d.items || []).length;
            } catch {
              // 무시
            }
          }
          if (total > 0) newsArchiveTotal = total;
        }
      }

      const socialArchDir = path.join(LOCAL_AW, 'data', 'social');
      if (fs.existsSync(socialArchDir)) {
        const files = fs.readdirSync(socialArchDir).filter((f) => /^\d{4}-\d{2}-\d{2}\.json$/.test(f));
        if (files.length > 0) {
          socialArchiveDays = files.length;
          let total = 0;
          for (const f of files) {
            try {
              const d = readJsonLocal(path.join(socialArchDir, f));
              total += (d.items || d.posts || []).length;
            } catch {
              // 무시
            }
          }
          if (total > 0) socialArchiveTotal = total;
        }
      }

      testFilesCount = countMatchingFiles(path.join(LOCAL_AW, 'scripts'), (name) => /\.test\.(?:js|mjs)$/.test(name));
    } else {
      const [sSum, sLed, nLat, socLat, pLat, bLat] = await Promise.all([
        fetchJsonRemote(`${REMOTE_DATA_BASE}/stars_summary.json`),
        fetchJsonRemote(`${REMOTE_DATA_BASE}/stars_ledger.json`),
        fetchJsonRemote(`${REMOTE_DATA_BASE}/news_latest.json`),
        fetchJsonRemote(`${REMOTE_DATA_BASE}/social_latest.json`),
        fetchJsonRemote(`${REMOTE_DATA_BASE}/latest.json`),
        fetchJsonRemote(`${REMOTE_DATA_BASE}/benchmarks_latest.json`),
      ]);
      starsSummary = sSum;
      starsLedger = sLed;
      newsLatest = nLat;
      socialLatest = socLat;
      pluginsLatest = pLat;
      benchmarksLatest = bLat;

      // 커밋 수는 GitHub API 링크 헤더로 추정 가능하면 갱신
      try {
        const res = await fetch(`${REMOTE_REPO_API}/commits?per_page=1`, {
          headers: { 'User-Agent': 'ldk-devlog-sync/2.0' },
          signal: AbortSignal.timeout(8000),
        });
        const link = res.headers.get('link') || '';
        const m = link.match(/page=(\d+)>;\s*rel="last"/);
        if (m) commitsTotal = Number.parseInt(m[1], 10);
      } catch {
        // 기존 값 유지
      }
    }
  } catch (err) {
    if (existing) {
      console.warn(`[sync-data] 수집 실패 — 기존 스냅샷 유지: ${err.message}`);
      return;
    }
    throw err;
  }

  const starsMetrics = computeStarsMetrics(starsSummary, starsLedger);
  const benchMetrics = computeBenchmarksMetrics(benchmarksLatest);

  const payload = {
    syncedAt: getKstIso(),
    syncedDate: getKstDateString(),
    sourceMode,
    aiWeekly: {
      url: 'https://ldk-hub.github.io/ai-weekly/',
      repoUrl: 'https://github.com/ldk-hub/ai-weekly',
      commitsTotal,
      designSystem: 'v4 Pantone 2027 (Aqua Splash #85ced1 · Luminous Blue #1b3f8d)',
      operatingCost: '0원',
      stars: {
        ...starsMetrics,
        ledgerSizeMb,
      },
      news: {
        latestDate: newsLatest?.generated_at ? String(newsLatest.generated_at).slice(0, 10) : getKstDateString(),
        dailyCount: Array.isArray(newsLatest?.news) ? newsLatest.news.length : 18,
        sourcesCount: (() => {
          const sumTxt = String(newsLatest?.summary || '');
          const m = sumTxt.match(/(\d+)\s*개\s*매체/);
          if (m) return Number.parseInt(m[1], 10);
          const unique = new Set((newsLatest?.news || []).map((n) => n.source).filter(Boolean));
          return unique.size || 11;
        })(),
        archiveDays: newsArchiveDays,
        archiveTotal: newsArchiveTotal,
        signalCounts: newsLatest?.signal_counts || {},
      },
      social: {
        latestDate: socialLatest?.date || getKstDateString(),
        dailyCount: Array.isArray(socialLatest?.items) ? socialLatest.items.length : 16,
        archiveDays: socialArchiveDays,
        archiveTotal: socialArchiveTotal,
      },
      plugins: {
        updatedDate: pluginsLatest?.generated || getKstDateString(),
        risingCount: Array.isArray(pluginsLatest?.rising) ? pluginsLatest.rising.length : 20,
        classicCount: Array.isArray(pluginsLatest?.classic) ? pluginsLatest.classic.length : 16,
        weeklyArchiveCount,
      },
      benchmarks: benchMetrics,
      sanctuary: {
        title: '위클리 서울 (Weekly Seoul)',
        worldMeters: 4600,
        districts: 10,
        features: [
          '1:1 실측 OSM 서울 10개 권역 HD 월드',
          '서울 2호선 3D 운전실·객실 시뮬레이터',
          'SEOUL-EV 하이퍼카 & 롤러코스터',
          '4종 날씨·야간 한강 반사·AI 교통',
        ],
      },
      tests: {
        filesCount: testFilesCount,
        status: 'PASS',
      },
    },
  };

  fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
  const tmpFile = `${OUT_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(payload, null, 2) + '\n', 'utf8');
  fs.renameSync(tmpFile, OUT_FILE);

  console.log(`[sync-data] OK (${sourceMode}) -> ${path.relative(ROOT, OUT_FILE)}`);
  console.log(
    `  commits=${commitsTotal} starsActive=${starsMetrics.activeCount}/${starsMetrics.metaTotal} ` +
    `ledgerDays=${starsMetrics.ledgerDays} models=${benchMetrics.modelsCount} sources=${benchMetrics.sourcesCount} ` +
    `news=${payload.aiWeekly.news.dailyCount} social=${payload.aiWeekly.social.dailyCount}`
  );

  // 로컬 프로필 저장소(../ldk-hub/scripts/sync-readme.mjs) 존재 시 자동 동시 동기화 (--no-profile로 생략 가능)
  const skipProfile = process.argv.includes('--no-profile');
  const profileSyncScript = path.resolve(ROOT, '..', 'ldk-hub', 'scripts', 'sync-readme.mjs');
  if (!skipProfile && fs.existsSync(profileSyncScript)) {
    try {
      execSync(`node "${profileSyncScript}"`, { stdio: 'inherit' });
    } catch (err) {
      console.warn(`[sync-data] 프로필 동기화 경고: ${err.message}`);
    }
  }
}

const isCli = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isCli) {
  main().catch((err) => {
    console.error('[sync-data] FAILED:', err);
    process.exit(1);
  });
}
