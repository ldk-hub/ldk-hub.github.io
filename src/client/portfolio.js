export function initPortfolio() {
  // 1. 프로젝트 아키텍처 / ADR / 갤러리 전환 탭
  const tablists = [...document.querySelectorAll('.pf-tabs[role="tablist"]')];
  for (const list of tablists) {
    const tabs = [...list.querySelectorAll('[role="tab"]')];
    const activate = (targetTab) => {
      const panelId = targetTab.getAttribute('aria-controls');
      const container = list.closest('.pf-project');
      tabs.forEach((t) => {
        const selected = t === targetTab;
        t.setAttribute('aria-selected', String(selected));
        t.setAttribute('tabindex', selected ? '0' : '-1');
      });
      if (container) {
        container.querySelectorAll('[role="tabpanel"]').forEach((p) => {
          p.hidden = p.id !== panelId;
        });
      }
    };

    tabs.forEach((tab, idx) => {
      tab.addEventListener('click', () => activate(tab));
      tab.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          const next = tabs[(idx + 1) % tabs.length];
          activate(next);
          next.focus();
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          const prev = tabs[(idx - 1 + tabs.length) % tabs.length];
          activate(prev);
          prev.focus();
        }
      });
    });
  }

  // 2. STAR 케이스 스터디 카테고리 필터
  const starGrid = document.getElementById('star-grid');
  if (starGrid) {
    const starChips = [...document.querySelectorAll('[data-star-filter]')];
    const starCards = [...starGrid.querySelectorAll('.star-card')];
    starChips.forEach((chip) => {
      chip.addEventListener('click', () => {
        const filter = chip.dataset.starFilter || 'all';
        starChips.forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
        starCards.forEach((card) => {
          card.hidden = filter !== 'all' && card.dataset.domain !== filter;
        });
      });
    });
  }

  // 3. AI위클리 라이브 텔레메트리 비차단 갱신 (실패 시 빌드 내장 스냅샷 무소음 유지)
  const starsEl = document.querySelector('[data-live-stars]');
  const modelsEl = document.querySelector('[data-live-models]');
  if (starsEl || modelsEl) {
    const base = 'https://ldk-hub.github.io/ai-weekly/data';
    if (starsEl) {
      fetch(`${base}/stars_summary.json`, { signal: AbortSignal.timeout(5000) })
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          const repos = d?.meta?.repos;
          if (!repos) return;
          const active = Object.values(repos).filter((x) => !x?.gone && !x?.dormant).length;
          if (active > 0 && d?.ledger) {
            const ledgerActive = Object.entries(d.ledger).filter(([k, h]) => Array.isArray(h) && h.length > 0 && !repos[k]?.gone && !repos[k]?.dormant).length;
            starsEl.textContent = `${ledgerActive || active} / ${Object.keys(repos).length}`;
          }
        })
        .catch(() => {});
    }
    if (modelsEl) {
      fetch(`${base}/benchmarks_latest.json`, { signal: AbortSignal.timeout(5000) })
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          const count = Array.isArray(d?.model_benchmarks) ? d.model_benchmarks.length : 0;
          if (count > 0) modelsEl.textContent = `${count}모델`;
        })
        .catch(() => {});
    }
  }
}
