import avatarCatalog from '../../content/pages/avatars.json';
import { PROTECTED_AVATAR_IDS } from './visitor-avatar-constants';

export type DefaultAvatar = {
  readonly id: string;
  readonly title: string;
  readonly group: string;
  readonly url: string;
};

export { PROTECTED_AVATAR_IDS };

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

export { anonymousAvatarUrl, DEFAULT_AVATAR_FILES } from './visitor-avatar-files';
