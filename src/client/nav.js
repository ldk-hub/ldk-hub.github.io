export function initMobileNav() {
  const openBtn = document.getElementById('mobile-menu-open');
  const closeBtn = document.getElementById('mobile-menu-close');
  const drawer = document.getElementById('mobile-nav');
  if (!openBtn || !drawer) return;

  function setOpen(show) {
    drawer.hidden = !show;
    openBtn.setAttribute('aria-expanded', String(show));
    if (show && closeBtn) closeBtn.focus();
  }

  openBtn.addEventListener('click', () => setOpen(true));
  if (closeBtn) closeBtn.addEventListener('click', () => setOpen(false));
  drawer.addEventListener('click', (e) => {
    if (e.target === drawer) setOpen(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !drawer.hidden) setOpen(false);
  });
}
