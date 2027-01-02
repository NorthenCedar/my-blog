/** 默认头像静态文件名清单，供匿名留言轻量随机分配，与 DEFAULT_AVATARS 保持逐一同步（由测试校验）。 */
export const DEFAULT_AVATAR_FILES = [
  'helix.svg',
  'orbit.svg',
  'infinity.svg',
  'lunar-eclipse.webp',
  'dorothy-comic.png',
  'ptilopsis-comic.png',
  'muelsyse-comic.png',
  'dorothy-fate.png',
  'ptilopsis-quiescence.png',
  'muelsyse-golden.png',
  'fav-hood.webp',
  'fav-azure.webp',
  'fav-lily.webp',
  'fav-veil.webp',
  'fav-dorothy-dove.webp',
  'fav-dorothy-inf.webp',
  'fav-taiga.webp',
  'fav-pink.webp',
] as const;

/** 匿名留言按类型与 ID 做 32 位哈希，均匀随机映射到全部默认头像；新增头像自动参与，同条留言刷新稳定。 */
export function anonymousAvatarUrl(kind: string, id: number) {
  let h = ((Math.abs(Math.trunc(id)) | 0) ^ (kind === 'reply' ? 0x9e3779b9 : 0x85ebca6b)) >>> 0;
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35) >>> 0;
  h = (h ^ (h >>> 16)) >>> 0;
  return `/avatars/${DEFAULT_AVATAR_FILES[h % DEFAULT_AVATAR_FILES.length]}`;
}
