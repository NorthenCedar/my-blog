import avatarCatalog from '../../content/pages/avatars.json' with { type: 'json' };

export type DefaultAvatar = {
  readonly id: string;
  readonly title: string;
  readonly group: string;
  readonly url: string;
};

/** 兼容早期访客账户的历史内置标识，写作台允许修改名称或分组，但禁止删除。 */
export const PROTECTED_AVATAR_IDS = [
  'helix',
  'orbit',
  'infinity',
  'leaf',
  'flask',
  'crystal',
  'dorothy',
  'ptilopsis',
  'muelsyse',
] as const;

/** 兼容旧账户的图案标识；旧 silence 记录映射到白面鸮，无需迁移数据库。 */
export const DEFAULT_AVATARS: readonly DefaultAvatar[] = avatarCatalog.groups.flatMap(group =>
  group.items.map(item => ({
    id: item.id,
    title: item.title,
    group: group.title,
    url: `/avatars/${item.file}`,
  })),
);

export const defaultAvatarUrl = (id: string) =>
  DEFAULT_AVATARS.find(avatar => avatar.id === (id === 'silence' ? 'ptilopsis' : id))?.url ?? '/avatars/helix.svg';

export { anonymousAvatarUrl, DEFAULT_AVATAR_FILES } from './visitor-avatar-files.ts';
