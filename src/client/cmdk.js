let searchIndex = null;
let loadPromise = null;

async function ensureIndex() {
  if (searchIndex) return searchIndex;
  if (!loadPromise) {
    loadPromise = fetch('/search-index.json')
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        searchIndex = Array.isArray(data) ? data : [];
        return searchIndex;
      })
      .catch(() => {
        searchIndex = [];
        return searchIndex;
      });
  }
  return loadPromise;
}

function escapeHtml(str) {
  return String(str || '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function initCmdk() {
  const dialog = document.getElementById('cmdk-dialog');
  const openBtn = document.getElementById('cmdk-open');
  const closeBtn = document.getElementById('cmdk-close');
  const input = document.getElementById('cmdk-input');
  const resultsEl = document.getElementById('cmdk-results');
  if (!dialog || !input || !resultsEl) return;

  let activeIdx = 0;
  let currentItems = [];

  function render(query) {
    const q = query.trim().toLowerCase();
    const list = searchIndex || [];
    currentItems = q
      ? list.filter((item) => {
          const hay = `${item.title} ${item.excerpt || ''} ${(item.categories || []).join(' ')} ${(item.tags || []).join(' ')}`.toLowerCase();
          return hay.includes(q);
        })
      : list.slice(0, 12);

    activeIdx = 0;
    if (currentItems.length === 0) {
      resultsEl.innerHTML = `<div class="cmdk-empty">일치하는 글이 없습니다.</div>`;
      return;
    }

    resultsEl.innerHTML = currentItems
      .slice(0, 20)
      .map(
        (item, idx) => `
        <a href="${escapeHtml(item.url)}" class="cmdk-item" role="option" aria-selected="${idx === 0}">
          <span class="cmdk-item-title">${escapeHtml(item.title)}</span>
          <span class="cmdk-item-meta">${escapeHtml(item.kind || '')}${item.date ? ` · ${escapeHtml(item.date)}` : ''}</span>
        </a>`
      )
      .join('');
  }

  function updateActive(delta) {
    const links = resultsEl.querySelectorAll('.cmdk-item');
    if (!links.length) return;
    activeIdx = (activeIdx + delta + links.length) % links.length;
    links.forEach((el, i) => {
      const selected = i === activeIdx;
      el.setAttribute('aria-selected', String(selected));
      if (selected) el.scrollIntoView({ block: 'nearest' });
    });
  }

  async function open() {
    if (typeof dialog.showModal === 'function') {
      if (!dialog.open) dialog.showModal();
    } else {
      dialog.setAttribute('open', '');
    }
    input.value = '';
    input.focus();
    await ensureIndex();
    render(input.value);
  }

  function close() {
    if (dialog.open && typeof dialog.close === 'function') dialog.close();
    else dialog.removeAttribute('open');
  }

  if (openBtn) openBtn.addEventListener('click', open);
  if (closeBtn) closeBtn.addEventListener('click', close);

  // 배경 클릭 닫기
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) close();
  });

  input.addEventListener('input', () => render(input.value));
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      updateActive(1);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      updateActive(-1);
    } else if (e.key === 'Enter') {
      const selected = resultsEl.querySelector('.cmdk-item[aria-selected="true"]');
      if (selected) {
        e.preventDefault();
        window.location.href = selected.getAttribute('href');
      }
    }
  });

  document.addEventListener('keydown', (e) => {
    const target = e.target;
    const isEditing =
      target &&
      (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT' || target.isContentEditable);

    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (dialog.open) close();
      else open();
    } else if (e.key === '/' && !isEditing && !dialog.open) {
      e.preventDefault();
      open();
    }
  });
}
