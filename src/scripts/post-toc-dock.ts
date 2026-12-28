import { warmMotion } from './motion-loader';
import { createPlayerMorph } from './player-morph';

export interface PostTocDockController {
  syncActive: (href: string | null | undefined) => void;
  dispose: () => void;
}

/** 文章页移动端左下角悬浮目录抽屉（复刻全站音乐播放器液态玻璃与形变体验）。 */
export function initPostTocDock(doc: Document): PostTocDockController {
  const win = doc.defaultView;
  const dq = <T extends HTMLElement>(s: string) => doc.querySelector<T>(s);
  const dock = dq('[data-post-toc-dock]');
  if (!win || !dock) return { syncActive() {}, dispose() {} };

  const sel = (k: string) => `[data-ptd-${k}]`;
  const q = <T extends HTMLElement>(k: string) => dock.querySelector<T>(sel(k));
  const has = dock.dataset.hasToc === 'true';
  const topId = dock.dataset.topId || 'post-top';
  const bar = dock.querySelector<HTMLElement>('.ptd-bar');
  const toggle = q<HTMLButtonElement>('toggle');
  const panel = q('panel');
  const list = q('list');
  const curEl = q('current');
  const progEl = q('progress');
  const cpBtn = q<HTMLButtonElement>('copy');
  const cpLbl = q('copy-label');
  const links = [...dock.querySelectorAll<HTMLAnchorElement>(sel('link'))];
  const morph = has && panel && bar && q('morph') && q('content') && typeof window !== 'undefined'
    ? createPlayerMorph(dock, undefined, { panel: sel('panel'), content: sel('content'), bar: '.ptd-bar', sheet: sel('morph') })
    : null;

  const rail = dq('.post-rail');
  const anchor = (has && rail?.querySelector<HTMLElement>('.toc')) || dq('.post-body > .pagehead');
  const canonical = dq<HTMLLinkElement>('link[rel="canonical"]')?.href;
  const reduce = win.matchMedia('(prefers-reduced-motion: reduce)');
  const ac = new AbortController();
  const opts: AddEventListenerOptions = { signal: ac.signal };
  const passive: AddEventListenerOptions = { ...opts, passive: true };
  const on = (t: EventTarget | null | undefined, e: string, fn: (ev: any) => void, o = opts) => t?.addEventListener(e, fn, o);
  const cs = (el: Element) => win.getComputedStyle(el);

  let open = false, frame = 0, timer = 0, live = true, warmed = false;
  let cur = links.length ? 0 : -1;

  const center = () => {
    const it = list && cur >= 0 ? links[cur] : null;
    if (list && it) list.scrollTop = Math.max(0, it.offsetTop - (list.clientHeight - it.offsetHeight) / 2);
  };

  const mark = (i: number) => {
    if (i < 0 || i >= links.length) return;
    links.forEach((a, k) => k === i ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current'));
    cur = i;
    const text = links[i].textContent?.trim();
    if (curEl && text) curEl.textContent = text;
    if (progEl) progEl.textContent = `第 ${i + 1} / ${links.length} 节`;
    if (open) center();
  };

  const setOpen = (next: boolean) => {
    if (!has || !panel || !toggle || open === next) return;
    open = next;
    if (morph) morph.setOpen(open);
    else panel.hidden = !open;
    dock.toggleAttribute('data-toc-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? '收起本文目录' : '打开本文目录');
    if (open) { dock.removeAttribute('data-dock-hidden'); if (bar) bar.inert = false; center(); }
    else schedule();
  };

  const update = () => {
    frame = 0;
    if (!live) return;
    if (rail && cs(rail).position === 'sticky') {
      if (open) setOpen(false);
      dock.setAttribute('data-dock-hidden', '');
      if (bar) bar.inert = true;
      return;
    }

    const modal = !!dq('.lb.on,.splb.on,dialog:modal');
    dock.toggleAttribute('data-modal-hidden', modal);
    if (modal && open) setOpen(false);

    const show = !modal && (open || (anchor ? anchor.getBoundingClientRect().bottom <= 72 : win.scrollY > 240));
    dock.toggleAttribute('data-dock-hidden', !show);
    if (bar) bar.inert = !show;
    if (show && morph && !warmed) { warmed = true; void warmMotion(); }

    if (show && bar) {
      const r = bar.getBoundingClientRect(), mid = r.top + r.height / 2;
      const ft = [...doc.querySelectorAll('footer')].find((el) => { const b = el.getBoundingClientRect(); return mid >= b.top && mid <= b.bottom; });
      dock.style.setProperty('--ptd-page-ink', cs(doc.body).color);
      if (ft) dock.style.setProperty('--ptd-surface-ink', cs(ft).color);
      dock.toggleAttribute('data-over-footer', !!ft);
    }
  };

  const schedule = () => { if (live && !frame) frame = win.requestAnimationFrame(update); };
  const focus = (el: HTMLElement | null) => {
    if (!el) return;
    if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
    el.focus({ preventScroll: true });
  };
  const close = () => { setOpen(false); toggle?.focus({ preventScroll: true }); };
  const behavior = (): ScrollBehavior => (reduce.matches ? 'instant' : 'smooth');

  on(toggle, 'click', () => setOpen(!open));
  on(q('close'), 'click', close);
  on(doc, 'pointerdown', (e) => { if (open && !dock.contains(e.target as Node)) setOpen(false); });
  on(doc, 'keydown', (e) => { if (open && e.key === 'Escape') close(); });

  links.forEach((a, i) => on(a, 'click', (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    const href = a.getAttribute('href') || '';
    mark(i);
    setOpen(false);
    const hit = [...doc.querySelectorAll<HTMLAnchorElement>('.post-rail .toc a')].find((el) => el.getAttribute('href') === href);
    if (hit) { hit.click(); return; }
    const dst = href.startsWith('#') ? doc.getElementById(href.slice(1)) : null;
    if (dst) { focus(dst); dst.scrollIntoView({ block: 'start', behavior: behavior() }); }
  }));

  dock.querySelectorAll(sel('top')).forEach((el) => on(el, 'click', (e) => {
    e.preventDefault();
    setOpen(false);
    const railTop = dq<HTMLAnchorElement>('.post-tools a[href^="#"]');
    if (railTop) { railTop.click(); return; }
    if (win.location.hash) win.history.replaceState(win.history.state, '', `${win.location.pathname}${win.location.search}`);
    focus(doc.getElementById(topId));
    win.scrollTo({ top: 0, behavior: behavior() });
  }));

  if (cpBtn && canonical && win.navigator.clipboard?.writeText) {
    cpBtn.hidden = false;
    on(cpBtn, 'click', async () => {
      if (cpBtn.disabled) return;
      cpBtn.disabled = true;
      win.clearTimeout(timer);
      try {
        await win.navigator.clipboard.writeText(canonical);
        if (!live) return;
        if (cpLbl) cpLbl.textContent = '已复制';
        timer = win.setTimeout(() => { if (cpLbl) cpLbl.textContent = '复制链接'; }, 1600);
      } catch { if (live && cpLbl) cpLbl.textContent = '复制失败'; }
      finally { if (live) cpBtn.disabled = false; }
    });
  }

  for (const t of [win, win.visualViewport]) {
    on(t, 'scroll', schedule, passive);
    on(t, 'resize', schedule, passive);
  }
  if (links.length) mark(0);
  schedule();

  return {
    syncActive(href) {
      const i = href ? links.findIndex((a) => a.getAttribute('href') === href) : -1;
      if (i >= 0) mark(i);
    },
    dispose() {
      live = false;
      ac.abort();
      win.cancelAnimationFrame(frame);
      win.clearTimeout(timer);
      morph?.dispose();
      if (open) setOpen(false);
    },
  };
}
