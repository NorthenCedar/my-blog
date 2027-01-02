/** 兼容旧账户的图案标识；旧 silence 记录映射到白面鸮，无需迁移数据库。 */
export const DEFAULT_AVATARS = [
  { id: 'helix', title: '双螺旋', group: '科幻图案', url: '/avatars/helix.svg' },
  { id: 'orbit', title: '星轨', group: '科幻图案', url: '/avatars/orbit.svg' },
  { id: 'infinity', title: '无限环', group: '科幻图案', url: '/avatars/infinity.svg' },
  { id: 'lunar-eclipse', title: '星蚀', group: '科幻图案', url: '/avatars/lunar-eclipse.webp' },
  { id: 'leaf', title: '多萝西', group: 'Q 版', url: '/avatars/dorothy-comic.png' },
  { id: 'flask', title: '白面鸮', group: 'Q 版', url: '/avatars/ptilopsis-comic.png' },
  { id: 'crystal', title: '缪尔赛思', group: 'Q 版', url: '/avatars/muelsyse-comic.png' },
  { id: 'dorothy', title: '多萝西', group: '游戏立绘', url: '/avatars/dorothy-fate.png' },
  { id: 'ptilopsis', title: '白面鸮', group: '游戏立绘', url: '/avatars/ptilopsis-quiescence.png' },
  { id: 'muelsyse', title: '缪尔赛思', group: '游戏立绘', url: '/avatars/muelsyse-golden.png' },
  { id: 'fav-hood', title: '逢坂大河', group: '站长喜欢', url: '/avatars/fav-hood.webp' },
  { id: 'fav-azure', title: '耶拉', group: '站长喜欢', url: '/avatars/fav-azure.webp' },
  { id: 'fav-lily', title: '华法琳', group: '站长喜欢', url: '/avatars/fav-lily.webp' },
  { id: 'fav-veil', title: '七草荠', group: '站长喜欢', url: '/avatars/fav-veil.webp' },
  { id: 'fav-dorothy-dove', title: '多萝西', group: '站长喜欢', url: '/avatars/fav-dorothy-dove.webp' },
  { id: 'fav-dorothy-inf', title: '多萝西', group: '站长喜欢', url: '/avatars/fav-dorothy-inf.webp' },
  { id: 'fav-taiga', title: '逢坂大河', group: '站长喜欢', url: '/avatars/fav-taiga.webp' },
  { id: 'fav-pink', title: '塔莉娅', group: '站长喜欢', url: '/avatars/fav-pink.webp' },
] as const;

export const defaultAvatarUrl = (id: string) => DEFAULT_AVATARS.find(avatar => avatar.id === (id === 'silence' ? 'ptilopsis' : id))?.url ?? '/avatars/helix.svg';
export { anonymousAvatarUrl, DEFAULT_AVATAR_FILES } from './visitor-avatar-files';
