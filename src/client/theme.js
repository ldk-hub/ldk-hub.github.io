const THEME_KEY = 'ldk-theme';

export function getTheme() {
  return document.documentElement.getAttribute('data-theme') || 'dark';
}

export function setTheme(next) {
  const mode = next === 'light' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', mode);
  try {
    localStorage.setItem(THEME_KEY, mode);
  } catch {
    // 저장소 제한 환경 무시
  }
  const btn = document.getElementById('theme-toggle');
  if (btn) {
    btn.setAttribute('aria-pressed', String(mode === 'light'));
    btn.setAttribute('aria-label', mode === 'light' ? '다크 모드로 전환' : '라이트 모드로 전환');
    const icon = btn.querySelector('.theme-icon');
    if (icon) icon.textContent = mode === 'light' ? '☽' : '☀';
  }
}

export function initTheme() {
  setTheme(getTheme());
  const btn = document.getElementById('theme-toggle');
  if (!btn) return;
  btn.addEventListener('click', () => {
    setTheme(getTheme() === 'dark' ? 'light' : 'dark');
  });
}
