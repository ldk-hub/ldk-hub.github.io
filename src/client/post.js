export function initPostFeatures() {
  // 1. 읽기 진행률 바
  const bar = document.getElementById('read-progress');
  const article = document.getElementById('article-body');
  if (bar && article) {
    const updateProgress = () => {
      const rect = article.getBoundingClientRect();
      const total = Math.max(1, article.offsetHeight - window.innerHeight * 0.6);
      const passed = Math.max(0, -rect.top);
      const pct = Math.min(100, (passed / total) * 100);
      bar.style.width = `${pct.toFixed(1)}%`;
    };
    window.addEventListener('scroll', updateProgress, { passive: true });
    updateProgress();
  }

  // 2. TOC 스크롤스파이
  const tocLinks = [...document.querySelectorAll('.toc-rail .toc-link')];
  if (tocLinks.length > 0 && 'IntersectionObserver' in window) {
    const map = new Map();
    const targets = [];
    for (const link of tocLinks) {
      const id = decodeURIComponent((link.getAttribute('href') || '').slice(1));
      const el = id ? document.getElementById(id) : null;
      if (el) {
        map.set(el, link);
        targets.push(el);
      }
    }
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting);
        if (!visible.length) return;
        const first = visible[0].target;
        tocLinks.forEach((l) => l.classList.remove('is-active'));
        const activeLink = map.get(first);
        if (activeLink) activeLink.classList.add('is-active');
      },
      { rootMargin: '-80px 0px -65% 0px', threshold: 0 }
    );
    targets.forEach((t) => observer.observe(t));
  }

  // 3. 코드 블록 복사 버튼
  document.addEventListener('click', async (e) => {
    const btn = e.target.closest('.code-copy');
    if (!btn) return;
    const block = btn.closest('.code-block');
    const code = block?.querySelector('pre code');
    if (!code) return;
    const text = code.textContent || '';
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    const prev = btn.textContent;
    btn.textContent = '복사됨';
    setTimeout(() => {
      btn.textContent = prev || '복사';
    }, 1600);
  });

  // 4. 네이티브 <dialog> 이미지 라이트박스
  const lightbox = document.getElementById('lightbox-dialog');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxClose = document.getElementById('lightbox-close');
  if (lightbox && lightboxImg) {
    document.addEventListener('click', (e) => {
      const img = e.target.closest('.prose img, .pf-shot img');
      if (!img) return;
      const src = img.currentSrc || img.getAttribute('src');
      if (!src) return;
      lightboxImg.src = src;
      lightboxImg.alt = img.getAttribute('alt') || '확대 이미지';
      if (typeof lightbox.showModal === 'function') lightbox.showModal();
      else lightbox.setAttribute('open', '');
    });
    const close = () => {
      if (lightbox.open && typeof lightbox.close === 'function') lightbox.close();
      else lightbox.removeAttribute('open');
    };
    if (lightboxClose) lightboxClose.addEventListener('click', close);
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) close();
    });
  }
}
