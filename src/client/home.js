export function initHomeFilters() {
  const grid = document.getElementById('post-grid');
  if (!grid) return;

  const chips = [...document.querySelectorAll('[data-filter-cat]')];
  const sortSelect = document.getElementById('post-sort');
  const countEl = document.getElementById('post-count');
  const cards = [...grid.querySelectorAll('.post-card')];
  let activeCat = 'all';

  function apply() {
    const mode = sortSelect ? sortSelect.value : 'featured';
    const sorted = [...cards].sort((a, b) => {
      if (mode === 'featured') {
        const sa = a.dataset.sticky === 'true' ? 1 : 0;
        const sb = b.dataset.sticky === 'true' ? 1 : 0;
        if (sa !== sb) return sb - sa;
      }
      if (mode === 'oldest') {
        return (a.dataset.date || '').localeCompare(b.dataset.date || '');
      }
      return (b.dataset.date || '').localeCompare(a.dataset.date || '');
    });

    let visibleCount = 0;
    for (const card of sorted) {
      const cats = (card.dataset.cats || '').split('|');
      const match = activeCat === 'all' || cats.includes(activeCat);
      card.hidden = !match;
      if (match) visibleCount++;
      grid.appendChild(card);
    }
    if (countEl) countEl.textContent = `${visibleCount}편`;
  }

  for (const chip of chips) {
    chip.addEventListener('click', () => {
      activeCat = chip.dataset.filterCat || 'all';
      chips.forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
      apply();
    });
  }

  if (sortSelect) sortSelect.addEventListener('change', apply);
  apply();
}
