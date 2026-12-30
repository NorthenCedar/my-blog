import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';

const home = readFileSync('src/pages/index.astro', 'utf8');
const initializer = home.match(/<script\b[^>]*data-home-stack-init\b[^>]*>([\s\S]*?)<\/script>/)?.[1] ?? '';

// 只替换浏览器边界；执行首页实际的同步初始化脚本，检查 open 的可观察状态。
function openHome(width: number) {
  const details = { tagName: 'DETAILS', open: true };
  const document = Object.assign(new EventTarget(), { currentScript: { previousElementSibling: details } });
  const queries: { media: EventTarget & { matches: boolean }; max: number; min: number }[] = [];
  const matchMedia = (query: string) => {
    const max = Number(query.match(/max-width\s*:\s*([\d.]+)px/)?.[1] ?? Infinity);
    const min = Number(query.match(/min-width\s*:\s*([\d.]+)px/)?.[1] ?? 0);
    const media = Object.assign(new EventTarget(), { matches: width >= min && width <= max });
    queries.push({ media, max, min });
    return media;
  };
  runInNewContext(initializer, {
    document,
    window: { matchMedia },
    matchMedia,
  });
  return {
    details,
    leave() { document.dispatchEvent(new Event('astro:before-swap')); },
    resize(nextWidth: number) {
      for (const { media, max, min } of queries) {
        const matches = nextWidth >= min && nextWidth <= max;
        if (matches !== media.matches) {
          media.matches = matches;
          media.dispatchEvent(new Event('change'));
        }
      }
    },
  };
}

describe('首页技术栈的手机折叠', () => {
  it('767px 初次初始化即收起服务端展开的明细', () => {
    expect(openHome(767).details.open).toBe(false);
  });

  it('768px 保持明细直接展开', () => {
    expect(openHome(768).details.open).toBe(true);
  });

  it('手机手动展开后，同一断点内调整宽度仍保留阅读状态', () => {
    const view = openHome(390);
    view.details.open = true;
    view.resize(600);
    expect(view.details.open).toBe(true);
  });

  it('从手机跨到桌面会展开，再回到手机会收起', () => {
    const view = openHome(767);
    view.details.open = false;
    view.resize(768);
    expect(view.details.open).toBe(true);
    view.resize(767);
    expect(view.details.open).toBe(false);
  });

  it('站内离开后，跨断点不再改变离页的折叠面板', () => {
    const view = openHome(390);
    view.leave();
    view.resize(768);
    expect(view.details.open).toBe(false);
  });
});

describe('首页旧版 WebView 兼容防线', () => {
  it('首屏色场 --dusk-depth 默认走 vh 兜底，再由 @supports 升级到 svh', () => {
    const baseSky = home.match(/\.home-sky\s*\{([^}]*)\}/)?.[1] ?? '';
    expect(baseSky).toContain('--dusk-depth: clamp(7rem, 23vh, 17rem)');
    expect(baseSky).not.toContain('svh');
    expect(home).toMatch(
      /@supports\s*\(height:\s*100svh\)\s*\{\s*\.home-sky\s*\{[^}]*--dusk-depth:\s*clamp\(7rem,\s*23svh,\s*17rem\)/,
    );
  });

  it('首屏 ∞ 标志遮罩使用纯白 Alpha 通道与拆分式 mask 长属性（不依赖 luminance 或 -webkit-mask 斜杠简写）', async () => {
    expect(home).not.toContain('mask-mode: luminance');
    expect(home).not.toMatch(/-webkit-mask\s*:/);
    expect(home).toContain('-webkit-mask-image:');
    expect(home).toContain('-webkit-mask-size: contain;');
    for (const file of ['public/art/inf-mask.png', 'public/art/inf-mask-edge.png']) {
      const { data, info } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
      let minA = 255;
      let maxA = 0;
      let nonWhite = 0;
      let borderResidue = 0;
      for (let y = 0; y < info.height; y++) {
        for (let x = 0; x < info.width; x++) {
          const i = (y * info.width + x) * 4;
          if (data[i] !== 255 || data[i + 1] !== 255 || data[i + 2] !== 255) nonWhite++;
          const a = data[i + 3];
          if (a < minA) minA = a;
          if (a > maxA) maxA = a;
          if ((x < 20 || x >= info.width - 20 || y < 20 || y >= info.height - 20) && a !== 0) {
            borderResidue++;
          }
        }
      }
      expect(nonWhite, `${file} 的 RGB 通道必须全为纯白 255`).toBe(0);
      expect(borderResidue, `${file} 四周边缘 20px 内不应有残留杂线像素`).toBe(0);
      expect(minA, `${file} 必须包含透明底（Alpha = 0）`).toBe(0);
      expect(maxA, `${file} 必须包含可见前景（Alpha > 200）`).toBeGreaterThan(200);
    }
  });
});
