import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { initPostTocDock } from '../src/scripts/post-toc-dock';

class FakeEl extends EventTarget {
  hidden = false;
  disabled = false;
  inert = false;
  textContent = '';
  scrollTop = 0;
  clientHeight = 160;
  offsetTop = 0;
  offsetHeight = 44;
  dataset: Record<string, string> = {};
  attrs = new Map<string, string>();
  styleMap = new Map<string, string>();
  rect = { top: 0, bottom: 200, left: 0, right: 120, width: 120, height: 52 };
  children: FakeEl[] = [];
  clicked = 0;
  focused = 0;
  style = {
    setProperty: (k: string, v: string) => { this.styleMap.set(k, v); },
  };
  getAttribute(name: string) { return this.attrs.get(name) ?? null; }
  setAttribute(name: string, value: string) { this.attrs.set(name, value); }
  removeAttribute(name: string) { this.attrs.delete(name); }
  hasAttribute(name: string) { return this.attrs.has(name); }
  toggleAttribute(name: string, force?: boolean) {
    const on = force ?? !this.attrs.has(name);
    if (on) this.attrs.set(name, '');
    else this.attrs.delete(name);
    return on;
  }
  getBoundingClientRect() { return this.rect; }
  contains(node: unknown) { return node === this || this.children.includes(node as FakeEl); }
  click() { this.clicked++; }
  focus() { this.focused++; }
  querySelector(selector: string) { return this.children.find((c) => c.attrs.has(selector.replace(/^\[|\]$/g, '')) || c.attrs.get('class')?.includes(selector.slice(1))) ?? null; }
  querySelectorAll(selector: string) {
    const key = selector.replace(/^\[|\]$/g, '');
    return this.children.filter((c) => c.attrs.has(key));
  }
}

function createFixture(opts?: {
  hasToc?: boolean;
  desktop?: boolean;
  modal?: boolean;
  overFooter?: boolean;
  clipboard?: 'ok' | 'denied' | 'absent';
  withRailTop?: boolean;
}) {
  const hasToc = opts?.hasToc ?? true;
  const desktop = opts?.desktop ?? false;
  let modal = opts?.modal ?? false;
  const overFooter = opts?.overFooter ?? false;
  const clipboard = opts?.clipboard ?? 'ok';

  const dock = new FakeEl();
  dock.dataset = { hasToc: String(hasToc), topId: 'post-top' };
  dock.setAttribute('data-dock-hidden', '');

  const bar = new FakeEl();
  bar.setAttribute('class', 'ptd-bar');
  bar.rect = { top: 760, bottom: 812, left: 12, right: 140, width: 128, height: 52 };

  const toggle = new FakeEl();
  toggle.setAttribute('data-ptd-toggle', '');
  const panel = new FakeEl();
  panel.setAttribute('data-ptd-panel', '');
  panel.hidden = true;
  const closeBtn = new FakeEl();
  closeBtn.setAttribute('data-ptd-close', '');
  const list = new FakeEl();
  list.setAttribute('data-ptd-list', '');
  list.clientHeight = 160;
  const currentText = new FakeEl();
  currentText.setAttribute('data-ptd-current', '');
  const progressText = new FakeEl();
  progressText.setAttribute('data-ptd-progress', '');
  const copyBtn = new FakeEl();
  copyBtn.setAttribute('data-ptd-copy', '');
  copyBtn.hidden = true;
  const copyLabel = new FakeEl();
  copyLabel.setAttribute('data-ptd-copy-label', '');
  copyLabel.textContent = '复制链接';
  const topBtn = new FakeEl();
  topBtn.setAttribute('data-ptd-top', '');

  const links = hasToc
    ? ['第一节', '第二节', '第三节'].map((label, i) => {
        const a = new FakeEl();
        a.setAttribute('data-ptd-link', '');
        a.setAttribute('href', `#sec-${i}`);
        a.textContent = label;
        a.offsetTop = i * 120;
        a.offsetHeight = 44;
        return a;
      })
    : [];

  dock.children = [
    bar,
    ...(hasToc ? [toggle, panel, closeBtn, list, currentText, progressText, copyBtn, copyLabel, ...links] : []),
    topBtn,
  ];

  const rail = new FakeEl();
  const railToc = new FakeEl();
  railToc.setAttribute('class', 'toc');
  railToc.rect = { top: 120, bottom: 320, left: 0, right: 360, width: 360, height: 200 };
  rail.children = [railToc];
  const railLinks = links.map((l) => {
    const a = new FakeEl();
    a.setAttribute('href', l.getAttribute('href')!);
    return a;
  });

  const railTop = new FakeEl();
  railTop.setAttribute('href', '#post-top');
  const pagehead = new FakeEl();
  pagehead.rect = { top: 40, bottom: 260, left: 0, right: 360, width: 360, height: 220 };
  const footer = new FakeEl();
  footer.rect = overFooter
    ? { top: 720, bottom: 900, left: 0, right: 390, width: 390, height: 180 }
    : { top: 2000, bottom: 2200, left: 0, right: 390, width: 390, height: 200 };
  const body = new FakeEl();
  const outside = new FakeEl();

  const frames = new Map<number, FrameRequestCallback>();
  const timers = new Map<number, () => void>();
  let seq = 0;
  const scrolls: ScrollToOptions[] = [];
  const writes: string[] = [];
  const reduce = Object.assign(new EventTarget(), { matches: false });

  const view = Object.assign(new EventTarget(), {
    scrollY: 0,
    location: { hash: '#sec-1', pathname: '/posts/demo/', search: '' },
    history: {
      state: { k: 1 },
      replaceState: (_s: unknown, _t: string, url: string) => {
        view.location.hash = url.includes('#') ? url.slice(url.indexOf('#')) : '';
      },
    },
    scrollTo: (arg: ScrollToOptions) => { scrolls.push(arg); },
    matchMedia: () => reduce,
    visualViewport: Object.assign(new EventTarget(), { height: 844, offsetTop: 0 }),
    getComputedStyle: (el: FakeEl) => ({
      position: desktop && el === rail ? 'sticky' : 'static',
      color: el === footer ? 'rgb(240, 240, 240)' : 'rgb(26, 26, 26)',
    }),
    navigator: {
      clipboard: clipboard === 'absent'
        ? undefined
        : {
            writeText: async (text: string) => {
              if (clipboard === 'denied') throw new Error('denied');
              writes.push(text);
            },
          },
    },
    requestAnimationFrame: (fn: FrameRequestCallback) => { frames.set(++seq, fn); return seq; },
    cancelAnimationFrame: (id: number) => { frames.delete(id); },
    setTimeout: (fn: () => void) => { timers.set(++seq, fn); return seq; },
    clearTimeout: (id: number) => { timers.delete(id); },
  });

  const doc = Object.assign(new EventTarget(), {
    defaultView: view,
    body,
    getElementById: (id: string) => (id === 'post-top' ? pagehead : null),
    querySelector: (sel: string) => {
      if (sel === '[data-post-toc-dock]') return dock;
      if (sel === '.post-rail') return rail;
      if (sel === '.post-tools a[href^="#"]') return opts?.withRailTop ? railTop : null;
      if (sel === '.post-body > .pagehead') return pagehead;
      if (sel.includes('canonical')) return { href: 'https://northcedar.top/posts/demo/' };
      if (sel.includes('.lb.on')) return modal ? {} : null;
      return null;
    },
    querySelectorAll: (sel: string) => {
      if (sel === '.post-rail .toc a') return railLinks;
      if (sel === 'footer') return [footer];
      return [];
    },
  });

  const controller = initPostTocDock(doc as unknown as Document);
  const flush = () => {
    const listFns = [...frames.values()];
    frames.clear();
    listFns.forEach((fn) => fn(0));
  };

  return {
    controller,
    dock,
    bar,
    toggle,
    panel,
    closeBtn,
    list,
    currentText,
    progressText,
    copyBtn,
    copyLabel,
    topBtn,
    links,
    railToc,
    railLinks,
    railTop,
    pagehead,
    outside,
    doc,
    view,
    scrolls,
    writes,
    frames,
    timers,
    flush,
    setModal(next: boolean) { modal = next; },
  };
}

describe('移动端文章悬浮目录抽屉', () => {
  it('滚动超过顶部目录后浮现，滚回顶部时自动隐藏', () => {
    const f = createFixture();
    f.flush();
    expect(f.dock.hasAttribute('data-dock-hidden')).toBe(true);
    expect(f.bar.inert).toBe(true);

    f.railToc.rect.bottom = 40;
    f.view.dispatchEvent(new Event('scroll'));
    f.flush();
    expect(f.dock.hasAttribute('data-dock-hidden')).toBe(false);
    expect(f.bar.inert).toBe(false);

    f.railToc.rect.bottom = 180;
    f.view.dispatchEvent(new Event('scroll'));
    f.flush();
    expect(f.dock.hasAttribute('data-dock-hidden')).toBe(true);
    f.controller.dispose();
  });

  it('桌面端侧栏为 sticky 时始终隐藏悬浮按钮', () => {
    const f = createFixture({ desktop: true });
    f.railToc.rect.bottom = -200;
    f.view.dispatchEvent(new Event('scroll'));
    f.flush();
    expect(f.dock.hasAttribute('data-dock-hidden')).toBe(true);
    f.controller.dispose();
  });

  it('点击胶囊可展开/收起面板，点击外部或按 Escape 收起', () => {
    const f = createFixture();
    f.railToc.rect.bottom = 0;
    f.flush();

    f.toggle.dispatchEvent(new Event('click'));
    expect(f.panel.hidden).toBe(false);
    expect(f.dock.hasAttribute('data-toc-open')).toBe(true);
    expect(f.toggle.getAttribute('aria-expanded')).toBe('true');

    const outsideEvt = new Event('pointerdown');
    Object.defineProperty(outsideEvt, 'target', { value: f.outside });
    f.doc.dispatchEvent(outsideEvt);
    expect(f.panel.hidden).toBe(true);
    expect(f.toggle.getAttribute('aria-expanded')).toBe('false');

    f.toggle.dispatchEvent(new Event('click'));
    expect(f.panel.hidden).toBe(false);
    f.doc.dispatchEvent(Object.assign(new Event('keydown'), { key: 'Escape' }));
    expect(f.panel.hidden).toBe(true);
    expect(f.toggle.focused).toBe(1);
    f.controller.dispose();
  });

  it('同步当前章节高亮、胶囊文字与进度，点击章节委托原目录跳转并收起', () => {
    const f = createFixture();
    f.railToc.rect.bottom = 0;
    f.flush();

    f.controller.syncActive('#sec-2');
    expect(f.links[2].getAttribute('aria-current')).toBe('location');
    expect(f.links[0].getAttribute('aria-current')).toBeNull();
    expect(f.currentText.textContent).toBe('第三节');
    expect(f.progressText.textContent).toBe('第 3 / 3 节');

    f.toggle.dispatchEvent(new Event('click'));
    expect(f.list.scrollTop).toBeGreaterThan(0);

    const clickEvt = Object.assign(new Event('click', { cancelable: true }), { button: 0 });
    f.links[1].dispatchEvent(clickEvt);
    expect(clickEvt.defaultPrevented).toBe(true);
    expect(f.panel.hidden).toBe(true);
    expect(f.railLinks[1].clicked).toBe(1);
    f.controller.dispose();
  });

  it('点击回到顶部时优先委托侧栏顶部链接（触发远距短滑传送），无侧栏链接时回退平滑滚回', () => {
    const delegated = createFixture({ withRailTop: true });
    delegated.railToc.rect.bottom = 0;
    delegated.flush();
    delegated.toggle.dispatchEvent(new Event('click'));
    const evt1 = new Event('click', { cancelable: true });
    delegated.topBtn.dispatchEvent(evt1);
    expect(evt1.defaultPrevented).toBe(true);
    expect(delegated.panel.hidden).toBe(true);
    expect(delegated.railTop.clicked).toBe(1);
    delegated.controller.dispose();

    const f = createFixture();
    f.railToc.rect.bottom = 0;
    f.flush();
    f.toggle.dispatchEvent(new Event('click'));

    const clickEvt = new Event('click', { cancelable: true });
    f.topBtn.dispatchEvent(clickEvt);
    expect(clickEvt.defaultPrevented).toBe(true);
    expect(f.panel.hidden).toBe(true);
    expect(f.view.location.hash).toBe('');
    expect(f.scrolls).toEqual([{ top: 0, behavior: 'smooth' }]);
    expect(f.pagehead.focused).toBe(1);
    f.controller.dispose();
  });

  it('覆盖深色页脚时切换页脚配色，模态层打开时隐藏并收起面板', () => {
    const f = createFixture({ overFooter: true });
    f.railToc.rect.bottom = -100;
    f.flush();
    expect(f.dock.hasAttribute('data-over-footer')).toBe(true);

    f.toggle.dispatchEvent(new Event('click'));
    f.setModal(true);
    f.view.dispatchEvent(new Event('scroll'));
    f.flush();
    expect(f.dock.hasAttribute('data-modal-hidden')).toBe(true);
    expect(f.panel.hidden).toBe(true);
    f.controller.dispose();
  });

  it('有剪贴板能力时展示复制按钮并反馈已复制，缺失时保持隐藏', async () => {
    const f = createFixture({ clipboard: 'ok' });
    expect(f.copyBtn.hidden).toBe(false);
    f.copyBtn.dispatchEvent(new Event('click'));
    await Promise.resolve();
    await Promise.resolve();
    expect(f.writes).toEqual(['https://northcedar.top/posts/demo/']);
    expect(f.copyLabel.textContent).toBe('已复制');
    f.controller.dispose();
    expect(f.timers.size).toBe(0);

    const noClip = createFixture({ clipboard: 'absent' });
    expect(noClip.copyBtn.hidden).toBe(true);
    noClip.controller.dispose();
  });

  it('组件样式复用音乐播放器液态玻璃与形变壳、不给玻璃面板本体加动画且不含字面量色值与 innerHTML', () => {
    const astro = readFileSync('src/components/PostTocDock.astro', 'utf8');
    const script = readFileSync('src/scripts/post-toc-dock.ts', 'utf8');
    expect(astro).toContain('liquid-glass liquid-glass--player');
    expect(astro).toContain('liquid-glass liquid-glass--round');
    expect(astro).toContain('ptd-morph music-glass');
    expect(astro).toContain('ptd-panel music-glass');
    expect(astro).not.toMatch(/\.ptd-panel(?::not\(\[hidden\]\))?\s*\{[^}]*animation\s*:/);
    expect(astro).not.toMatch(/<script\b/i);
    expect(astro).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(/i);
    expect(script).not.toContain('innerHTML');
  });
});
