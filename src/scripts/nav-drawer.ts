import { onPage } from './page-lifecycle';

type MountSiteMenu = typeof import('./staggered-site-menu').mountSiteMenu;
// 全站 SPA 换页共享同一份增强菜单模块缓存，避免切页后冷启动退回原生降级。
let cachedMount: MountSiteMenu | undefined;
let loadingMount: Promise<MountSiteMenu | undefined> | undefined;

function preloadMenu(): Promise<MountSiteMenu | undefined> {
  if (cachedMount) return Promise.resolve(cachedMount);
  if (!loadingMount) {
    loadingMount = import('./staggered-site-menu')
      .then(module => (cachedMount = module.mountSiteMenu))
      .catch(() => {
        loadingMount = undefined;
        return undefined;
      });
  }
  return loadingMount;
}

function canIdlePreload(): boolean {
  if (!navigator.onLine) return false;
  const conn = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  return !(conn && (conn.saveData || /2g/.test(conn.effectiveType ?? '')));
}

onPage(({ document, window, keep, addEventListener, setTimeout, clearTimeout }) => {
  const bar = document.querySelector('[data-scroll-topbar]');
  if (bar) {
    const scroll = () => bar.toggleAttribute('data-topbar-scrolled', scrollY > 50);
    addEventListener('scroll', scroll, { passive: true });
    scroll();
  }
  const fallback = document.querySelector<HTMLInputElement>('.navtog');
  const trigger = document.querySelector<HTMLButtonElement>('[data-nav-open]');
  const drawer = document.querySelector<HTMLDialogElement>('[data-staggered-menu]');
  if (!fallback || !trigger || typeof drawer?.showModal !== 'function') return;

  let active = true;
  let opening = false;
  let idleId = 0;
  let idleTimer = 0;
  const openFallback = () => {
    trigger.focus({ preventScroll: true });
    drawer.showModal();
    void preloadMenu();
  };

  trigger.hidden = false;
  const events = new AbortController();
  const options = { signal: events.signal };
  const warm = () => { void preloadMenu(); };
  trigger.addEventListener('pointerenter', warm, options);
  trigger.addEventListener('pointerdown', warm, options);
  trigger.addEventListener('touchstart', warm, { ...options, passive: true });
  trigger.addEventListener('focus', warm, options);

  // 页面空闲后静默预热增强菜单，弱网或移动端首次直接点击也能立刻播完整分层动画。
  if (!cachedMount && canIdlePreload()) {
    idleTimer = setTimeout(() => {
      idleTimer = 0;
      if (!active || cachedMount || !canIdlePreload()) return;
      if (typeof window.requestIdleCallback === 'function') {
        idleId = window.requestIdleCallback(() => {
          idleId = 0;
          if (active && canIdlePreload()) void preloadMenu();
        }, { timeout: 1200 });
      } else {
        void preloadMenu();
      }
    }, 900);
  }

  trigger.addEventListener('click', async () => {
    if (drawer.open || opening) return;
    if (cachedMount) {
      keep(cachedMount(trigger, drawer));
      events.abort();
      return;
    }
    // 网卡时先短暂等待增强模块到位（上限 350ms），避免轻易跳过完整分层动画；超时则用带同款 CSS 分层动画的原生抽屉即时兜底。
    opening = true;
    const loaded = await Promise.race([
      preloadMenu(),
      new Promise<undefined>(resolve => setTimeout(() => resolve(undefined), 350)),
    ]);
    opening = false;
    if (!active || drawer.open) return;
    if (loaded) {
      keep(loaded(trigger, drawer));
      events.abort();
      return;
    }
    openFallback();
  }, options);
  drawer.addEventListener('click', event => {
    if (event.target === drawer || (!event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey
      && (event.target as Element).closest('.sm-panel-item'))) {
      drawer.close();
    }
  }, options);
  // 公共脚本迟到时接管已打开的无脚本菜单。
  if (fallback.checked) {
    fallback.checked = false;
    openFallback();
  }
  keep(() => {
    active = false;
    clearTimeout(idleTimer);
    if (idleId && typeof window.cancelIdleCallback === 'function') window.cancelIdleCallback(idleId);
    events.abort();
    if (drawer.open) drawer.close();
  });
}, '[data-staggered-menu]');
