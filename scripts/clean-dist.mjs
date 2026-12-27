import fs from 'node:fs';
import path from 'node:path';

/**
 * Node 24 + Windows OneDrive 환경에서 fs.rmSync의 네이티브 크래시(0xC0000409)를 피하기 위해
 * unlinkSync + rmdirSync 기반의 순수 재귀 삭제를 수행한다.
 */
function safeRemoveRecursive(target) {
  if (!fs.existsSync(target)) return;
  const stat = fs.lstatSync(target);
  if (!stat.isDirectory()) {
    fs.unlinkSync(target);
    return;
  }
  for (const entry of fs.readdirSync(target)) {
    safeRemoveRecursive(path.join(target, entry));
  }
  fs.rmdirSync(target);
}

safeRemoveRecursive(path.resolve(process.cwd(), 'dist'));
