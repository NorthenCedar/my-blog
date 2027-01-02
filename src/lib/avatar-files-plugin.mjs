import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const catalogPath = fileURLToPath(new URL('../../content/pages/avatars.json', import.meta.url));
const targetId = fileURLToPath(new URL('./visitor-avatar-files.ts', import.meta.url)).replace(/\\/g, '/');

/**
 * 构建期把 content/pages/avatars.json 投影成极简文件名数组，
 * 让留言/文章页的匿名随机头像自动与默认头像目录保持单一事实源，同时不把中文名称与分组打进首屏闭包。
 */
export function createAvatarFilesPlugin() {
  return {
    name: 'northcedar-avatar-files',
    load(id) {
      const normalized = id.split('?')[0].replace(/\\/g, '/');
      if (normalized !== targetId) return null;
      this.addWatchFile(catalogPath);
      const raw = JSON.parse(readFileSync(catalogPath, 'utf8'));
      const files = [];
      for (const group of raw.groups ?? []) {
        for (const item of group.items ?? []) {
          if (item && typeof item.file === 'string' && item.file) files.push(item.file);
        }
      }
      return [
        `export const DEFAULT_AVATAR_FILES = ${JSON.stringify(files)};`,
        'export function anonymousAvatarUrl(kind, id) {',
        "  let h = ((Math.abs(Math.trunc(id)) | 0) ^ (kind === 'reply' ? 0x9e3779b9 : 0x85ebca6b)) >>> 0;",
        '  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b) >>> 0;',
        '  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35) >>> 0;',
        '  h = (h ^ (h >>> 16)) >>> 0;',
        '  return `/avatars/${DEFAULT_AVATAR_FILES[h % DEFAULT_AVATAR_FILES.length]}`;',
        '}',
      ].join('\n');
    },
  };
}
