import fs from 'node:fs';
import path from 'node:path';

/**
 * 로컬 ms-playwright 캐시에 이미 설치된 Chromium 또는 시스템 Chrome/Edge 경로를 자동 탐색한다.
 * CI 환경이나 최신 Playwright 바이너리가 이미 설치된 경우 undefined를 반환해 기본 실행 경로를 사용한다.
 */
export function resolveChromiumExecutable() {
  if (process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE && fs.existsSync(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE)) {
    return process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE;
  }

  if (process.platform === 'win32') {
    const localAppData = process.env.LOCALAPPDATA || '';
    const pwRoot = path.join(localAppData, 'ms-playwright');
    if (fs.existsSync(pwRoot)) {
      const dirs = fs.readdirSync(pwRoot).filter((d) => /^chromium_headless_shell-\d+$/.test(d)).sort().reverse();
      for (const d of dirs) {
        const exe = path.join(pwRoot, d, 'chrome-headless-shell-win64', 'chrome-headless-shell.exe');
        if (fs.existsSync(exe)) return exe;
      }
      const fullDirs = fs.readdirSync(pwRoot).filter((d) => /^chromium-\d+$/.test(d)).sort().reverse();
      for (const d of fullDirs) {
        const exe = path.join(pwRoot, d, 'chrome-win64', 'chrome.exe');
        if (fs.existsSync(exe)) return exe;
      }
    }
    const sysCandidates = [
      'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
      'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
      'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
      'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    ];
    for (const c of sysCandidates) {
      if (fs.existsSync(c)) return c;
    }
  }
  return undefined;
}
