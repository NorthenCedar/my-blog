export interface PostTocDockController {
  syncActive: (href: string | null | undefined) => void;
  dispose: () => void;
}

/** 文章页移动端左下角悬浮目录抽屉（复刻全站音乐播放器液态玻璃体验）。 */
export function initPostTocDock(doc: Document): PostTocDockController {
  const win = doc.defaultView;
  const dock = doc.querySelector<HTMLElement>('[data-post-toc-dock]');
  if (!win || !dock) return { syncActive() {}, dispose() {} };

  const q = <T extends HTMLElement>(s: string) => dock.querySelector<T>(s);
  const hasToc = dock.dataset.hasToc === 'true';
  const topId = dock.dataset.topId || 'post-top';
  const bar = q('.ptd-bar');
  const toggle = q<HTMLButtonElement>('[data-ptd-toggle]');
  const panel = q('[data-ptd-panel]');
  const list = q('[data-ptd-list]');
  const currentText = q('[data-ptd-current]');
  const progressText = q('[data-ptd-progress]');
  const copyBtn = q<HTMLButtonElement>('[data-ptd-copy]');
  const copyLabel = q('[data-ptd-copy-label]');
  const links = [...dock.querySelectorAll<HTMLAnchorElement>('[data-ptd-link]')];

  const rail = doc.querySelector<HTMLElement>('.post-rail');
  const anchor = (hasToc && rail?.querySelector<HTMLElement>('.toc')) || doc.querySelector<HTMLElement>('.post-body > .pagehead');
  const canonical = doc.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.href;
  const reduce = win.matchMedia('(prefers-reduced-motion: reduce)');
  const events = new AbortController();
  const options = { signal: events.signal };
  const passive = { ...options, passive: true };

  let open = false;
  let frame = 0;
  let copyTimer = 0;
  let live = true;
  let activeIndex = links.length ? 0 : -1;

  const scrollActiveIntoView = () => {
    const item = list && activeIndex >= 0 ? links[activeIndex] : null;
    if (list && item) list.scrollTop = Math.max(0, item.offsetTop - (list.clientHeight - item.offsetHeight) / 2);
  };

  const applyActive = (index: number) => {
    if (index < 0 || index >= links.length) return;
    links.forEach((link, i) => {
      if (i === index) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    activeIndex = index;
    const label = links[index].textContent?.trim();
    if (currentText && label) currentText.textContent = label;
    if (progressText) progressText.textContent = `第 ${index + 1} / ${links.length} 节`;
    if (open) scrollActiveIntoView();
  };

  const setOpen = (next: boolean) => {
    if (!hasToc || !panel || !toggle || open === next) return;
    open = next;
    panel.hidden = !open;
    dock.toggleAttribute('data-toc-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? '收起本文目录' : '打开本文目录');
    if (open) {
      dock.removeAttribute('data-dock-hidden');
      if (bar) bar.inert = false;
      scrollActiveIntoView();
    } else schedule();
  };

  const update = () => {
    frame = 0;
    if (!live) return;
    if (rail && win.getComputedStyle(rail).position === 'sticky') {
      if (open) setOpen(false);
      dock.setAttribute('data-dock-hidden', '');
      if (bar) bar.inert = true;
      return;
    }

    const modal = !!doc.querySelector('.lb.on,.splb.on,dialog:modal');
    dock.toggleAttribute('data-modal-hidden', modal);
    if (modal && open) setOpen(false);

    const passed = anchor ? anchor.getBoundingClientRect().bottom <= 72 : win.scrollY > 240;
    const show = !modal && (open || passed);
    dock.toggleAttribute('data-dock-hidden', !show);
    if (bar) bar.inert = !show;

    if (show && bar) {
      const r = bar.getBoundingClientRect();
      const mid = r.top + r.height / 2;
      const footer = [...doc.querySelectorAll('footer')].find((el) => {
        const b = el.getBoundingClientRect();
        return mid >= b.top && mid <= b.bottom;
      });
      dock.style.setProperty('--ptd-page-ink', win.getComputedStyle(doc.body).color);
      if (footer) dock.style.setProperty('--ptd-surface-ink', win.getComputedStyle(footer).color);
      dock.toggleAttribute('data-over-footer', !!footer);
    }
  };

  const schedule = () => {
    if (live && !frame) frame = win.requestAnimationFrame(update);
  };

  const focusNode = (el: HTMLElement | null) => {
    if (!el) return;
    if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
    el.focus({ preventScroll: true });
  };

  toggle?.addEventListener('click', () => setOpen(!open), options);
  q('[data-ptd-close]')?.addEventListener('click', () => {
    setOpen(false);
    toggle?.focus({ preventScroll: true });
  }, options);

  doc.addEventListener('pointerdown', (e) => {
    if (open && !dock.contains(e.target as Node)) setOpen(false);
  }, options);

  doc.addEventListener('keydown', (e) => {
    if (open && e.key === 'Escape') {
      setOpen(false);
      toggle?.focus({ preventScroll: true });
    }
  }, options);

  links.forEach((link, index) => {
    link.addEventListener('click', (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      e.preventDefault();
      const href = link.getAttribute('href') || '';
      applyActive(index);
      setOpen(false);
      const railLink = [...doc.querySelectorAll<HTMLAnchorElement>('.post-rail .toc a')].find((el) => el.getAttribute('href') === href);
      if (railLink) { railLink.click(); return; }
      const target = href.startsWith('#') ? doc.getElementById(href.slice(1)) : null;
      if (target) {
        focusNode(target);
        target.scrollIntoView({ block: 'start', behavior: reduce.matches ? 'instant' : 'smooth' });
      }
    }, options);
  });

  dock.querySelectorAll('[data-ptd-top]').forEach((el) => el.addEventListener('click', (e) => {
    e.preventDefault();
    setOpen(false);
    if (win.location.hash) win.history.replaceState(win.history.state, '', `${win.location.pathname}${win.location.search}`);
    focusNode(doc.getElementById(topId));
    win.scrollTo({ top: 0, behavior: reduce.matches ? 'instant' : 'smooth' });
  }, options));

  if (copyBtn && canonical && win.navigator.clipboard?.writeText) {
    copyBtn.hidden = false;
    copyBtn.addEventListener('click', async () => {
      if (copyBtn.disabled) return;
      copyBtn.disabled = true;
      win.clearTimeout(copyTimer);
      try {
        await win.navigator.clipboard.writeText(canonical);
        if (!live) return;
        if (copyLabel) copyLabel.textContent = '已复制';
        copyTimer = win.setTimeout(() => { if (copyLabel) copyLabel.textContent = '复制链接'; }, 1600);
      } catch {
        if (live && copyLabel) copyLabel.textContent = '复制失败';
      } finally {
        if (live) copyBtn.disabled = false;
      }
    }, options);
  }

  for (const target of [win, win.visualViewport]) {
    target?.addEventListener('scroll', schedule, passive);
    target?.addEventListener('resize', schedule, passive);
  }

  if (links.length) applyActive(0);
  schedule();

  return {
    syncActive(href) {
      if (!href || !links.length) return;
      const idx = links.findIndex((link) => link.getAttribute('href') === href);
      if (idx >= 0) applyActive(idx);
    },
    dispose() {
      live = false;
      events.abort();
      win.cancelAnimationFrame(frame);
      win.clearTimeout(copyTimer);
      if (open) setOpen(false);
    },
  };
}
