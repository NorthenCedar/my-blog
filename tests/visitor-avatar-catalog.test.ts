import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { anonymousAvatarUrl, DEFAULT_AVATAR_FILES, DEFAULT_AVATARS, defaultAvatarUrl } from '../src/lib/visitor-avatars';
import { profileOf, randomDefaultAvatar } from '../functions/api/_lib/visitor-core';
import { publicUser, type Account } from '../functions/api/_lib/visitor-store';
import { onRequestPost as accountPost } from '../functions/api/account';
import { visitorDatabase } from './_visitor-db';

const account = (avatar: string, avatar_version = '') => ({ id: 'a'.repeat(32), nickname: '读者', bio: '', avatar, avatar_version } as Account);

describe('默认头像兼容已有账户', () => {
  it.each([['dorothy', 'dorothy-fate'], ['ptilopsis', 'ptilopsis-quiescence'], ['muelsyse', 'muelsyse-golden']])('指定时装 %s 可以保存，并返回实际图片', (id, file) => {
    expect(profileOf({ nickname: '读者', avatar: id }, false).avatar).toBe(id);
    const url = publicUser(account(id), { COMMENTS_DB: {} as D1Database }).avatarUrl;
    expect(url).toBe(`/avatars/${file}.png`);
    const image = readFileSync(new URL('../public' + url, import.meta.url));
    expect(image.subarray(0, 8).toString('hex')).toBe('89504e470d0a1a0a');
  });
  it.each([['leaf', 'dorothy'], ['flask', 'ptilopsis'], ['crystal', 'muelsyse']])('已有 %s 选择仍有效，展示官方漫画 Q 版', (legacyId, name) => {
    expect(profileOf({ nickname: '读者', avatar: legacyId }, false).avatar).toBe(legacyId);
    expect(publicUser(account(legacyId), { COMMENTS_DB: {} as D1Database }).avatarUrl).toBe(`/avatars/${name}-comic.png`);
  });
  it('旧赫默立绘记录兼容为白面鸮幽静，新设置使用白面鸮标识', () => {
    expect(profileOf({ nickname: '读者', avatar: 'silence' }, false).avatar).toBe('silence');
    expect(publicUser(account('silence'), { COMMENTS_DB: {} as D1Database }).avatarUrl).toBe('/avatars/ptilopsis-quiescence.png');
  });
  it('科幻图案新增星蚀与站长喜欢分组共 9 枚 WebP 头像均可选中且文件有效', () => {
    const scifi = DEFAULT_AVATARS.filter(a => a.group === '科幻图案');
    expect(scifi.map(a => a.id)).toContain('lunar-eclipse');
    const favorites = DEFAULT_AVATARS.filter(a => a.group === '站长喜欢');
    expect(favorites).toHaveLength(8);
    for (const item of [scifi.find(a => a.id === 'lunar-eclipse')!, ...favorites]) {
      expect(profileOf({ nickname: '读者', avatar: item.id }, false).avatar).toBe(item.id);
      const url = publicUser(account(item.id), { COMMENTS_DB: {} as D1Database }).avatarUrl;
      expect(url).toBe(item.url);
      expect(url.endsWith('.webp')).toBe(true);
      const image = readFileSync(new URL('../public' + url, import.meta.url));
      expect(image.subarray(0, 4).toString('ascii')).toBe('RIFF');
      expect(image.subarray(8, 12).toString('ascii')).toBe('WEBP');
    }
  });
  it('匿名留言按 ID 稳定哈希覆盖全部默认头像，后续扩充列表自动生效', () => {
    expect(DEFAULT_AVATAR_FILES.map(f => `/avatars/${f}`)).toEqual(DEFAULT_AVATARS.map(a => a.url));
    const validUrls = new Set<string>(DEFAULT_AVATARS.map(a => a.url));
    const seen = new Set<string>();
    for (let id = 1; id <= 300; id++) {
      const commentUrl = anonymousAvatarUrl('comment', id);
      const replyUrl = anonymousAvatarUrl('reply', id);
      expect(validUrls.has(commentUrl)).toBe(true);
      expect(validUrls.has(replyUrl)).toBe(true);
      expect(anonymousAvatarUrl('comment', id)).toBe(commentUrl);
      seen.add(commentUrl);
      seen.add(replyUrl);
    }
    expect(seen.size).toBe(DEFAULT_AVATARS.length);
  });
  it('新注册访客从全部默认头像随机抽取初始头像并合法落库', async () => {
    const validIds = new Set<string>(DEFAULT_AVATARS.map(a => a.id));
    const picked = new Set<string>();
    for (let i = 0; i < 120; i++) {
      const id = randomDefaultAvatar();
      expect(validIds.has(id)).toBe(true);
      picked.add(id);
    }
    expect(picked.size).toBeGreaterThan(1);

    const { sqlite, db } = visitorDatabase();
    try {
      const res = await accountPost({
        request: new Request('https://example.test/api/account', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'X-NC-Request': '1', Origin: 'https://example.test', 'CF-Connecting-IP': '198.51.100.7' },
          body: JSON.stringify({ action: 'register', username: 'randavatar', email: 'rand@example.com', password: 'a-very-long-passphrase-for-avatar-test' }),
        }),
        env: { COMMENTS_DB: db, OWNER_USER_ID: '' },
      } as never);
      expect(res.status).toBe(201);
      const data = await res.json() as { user: { id: string; avatarUrl: string } };
      const row = sqlite.prepare('SELECT avatar FROM visitor_accounts WHERE id = ?').get(data.user.id) as { avatar: string };
      expect(validIds.has(row.avatar)).toBe(true);
      expect(data.user.avatarUrl).toBe(defaultAvatarUrl(row.avatar));
    } finally {
      sqlite.close();
    }
  });
  it('上传的私人头像优先于默认头像，未知 ID 不能成为图片路径', () => {
    const version = 'b'.repeat(32);
    expect(publicUser(account('leaf', version), { COMMENTS_DB: {} as D1Database }).avatarUrl).toBe(`/api/avatars?id=${'a'.repeat(32)}&v=${version}`);
    expect(() => profileOf({ nickname: '读者', avatar: '../private' }, false)).toThrow('请选择提供的默认头像');
  });
});
