import { onPage } from './page-lifecycle';
import type { PhotoWallOpen } from './photo-wall';

onPage(({ document, window, keep, matchMedia, MutationObserver, setTimeout, clearTimeout }) => {
  const ALBUM_LOAD_TIMEOUT_MS = 8000;
  const album = document.querySelector<HTMLElement>('[data-interactive-album]');
  if (!album) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    album.dataset.fallback = '';
    return;
  }
  const stage = album.querySelector<HTMLElement>('[data-album-stage]')!;
  const view = album.querySelector<HTMLElement>('[data-album-view]')!;
  const toggle = album.querySelector<HTMLButtonElement>('[data-album-toggle]')!;
  const wall = album.querySelector<HTMLElement>('.wf')!;
  const toggleLabel = toggle.querySelector('[data-album-toggle-label]')!;
  const links = Array.from(wall.querySelectorAll<HTMLAnchorElement>('a.frame'));
  if (!links.length) {
    album.dataset.fallback = '';
    return;
  }
  const photos = links.map(link => {
    const image = link.querySelector('img')!;
    const ratio = Number(image.getAttribute('width')) / Number(image.getAttribute('height'));
    return { src: image.src, full: link.href, alt: image.alt, ratio };
  });

  let live = true;
  let settled = false;
  let loadTimer = 0;
  let dispose: (() => void) | undefined;
  let setVisible: ((visible: boolean) => void) | undefined;
  const clearLoadTimer = () => {
    if (!loadTimer) return;
    clearTimeout(loadTimer);
    loadTimer = 0;
  };
  function showIndex(show: boolean) {
    album.dataset.scene = show ? 'index' : 'interactive';
    stage.hidden = show;
    wall.hidden = !show;
    toggleLabel.textContent = show ? '返回展览' : '查看全部';
    toggle.setAttribute('aria-pressed', String(show));
    setVisible?.(!show);
  }

  function fallback() {
    if (!live) return;
    clearLoadTimer();
    settled = true;
    delete album.dataset.scene;
    album.dataset.fallback = '';
    delete stage.dataset.loading;
    stage.hidden = true;
    toggle.hidden = true;
    wall.hidden = false;
    dispose?.();
    dispose = undefined;
  }

  keep(() => {
    live = false;
    clearLoadTimer();
    toggle.onclick = null;
    dispose?.();
    dispose = undefined;
  });

  stage.dataset.loading = '';
  stage.hidden = false;
  loadTimer = setTimeout(() => {
    if (!live || settled) return;
    window.console.warn('相册陈列加载超时，已回退到照片索引');
    fallback();
  }, ALBUM_LOAD_TIMEOUT_MS);

  function ready() {
    if (!live || settled) return;
    clearLoadTimer();
    settled = true;
    delete album.dataset.fallback;
    delete stage.dataset.loading;
    toggle.hidden = false;
    toggle.onclick = () => showIndex(!stage.hidden);
    showIndex(false);
  }

  if (album.dataset.layout === 'willow') {
    import('./willow-album-view').then(({ mountWillowAlbum }) => {
      if (!live) return;
      const mounted = mountWillowAlbum(view, photos, fallback);
      dispose = mounted.dispose;
      setVisible = mounted.setVisible;
      const root = document.documentElement;
      if (root.classList.contains('pt-play')) {
        // 后台准备照片并显示展览外壳，等换页遮幕撤掉后才启动飞入。
        setVisible = visible => { if (!visible) mounted.setVisible(false); };
        const observer = new MutationObserver(() => {
          if (root.classList.contains('pt-on')) return;
          observer.disconnect();
          setVisible = mounted.setVisible;
          if (album.dataset.scene === 'interactive') setVisible(true);
        });
        observer.observe(root, { attributes: true, attributeFilter: ['class'] });
      }
      return mounted.ready.then(ready);
    }).catch(error => {
      dispose?.();
      window.console.warn('Willow 相册初始化失败', error);
      fallback();
    });
    return;
  }

  import('./interactive-album-view').then(({ mountAlbum }) => {
    if (!live) return;
    const mounted = mountAlbum(view, {
      layout: album.dataset.layout === 'dome' ? 'dome' : 'infinite',
      photos,
      onOpen: (index, source) => {
        const link = links[index];
        if (!link) return;
        const event = new CustomEvent<PhotoWallOpen>('photo-wall:open', {
          detail: source, cancelable: true,
        });
        if (link.dispatchEvent(event)) link.click();
      },
      onReady: ready,
      onUnavailable: fallback,
    });
    dispose = mounted.dispose;
    const observer = new MutationObserver(mounted.refreshTheme);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    matchMedia('(max-width: 640px)').addEventListener('change', mounted.refreshTheme);
    // 原生整页离开由浏览器回收，Astro 换页由页面作用域卸载。
  }).catch(error => {
    window.console.warn('相册陈列初始化失败', error);
    fallback();
  });
}, '[data-interactive-album]');
