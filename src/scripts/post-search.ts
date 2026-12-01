import { createAnchorMotion } from './anchor-motion';

export interface SearchEntry {
  section: string;
  text: string;
  lower: string;
  target: HTMLElement;
}

export interface Snippet {
  before: string;
  match: string;
  after: string;
}

const MAX = 60;
const END = /[。！？；.!?\n]/;
const NESTED = /^(?:UL|OL|PRE|BLOCKQUOTE|TABLE|DIV)$/;

/** 从文本里切出包含关键字的那一句，左右超出窗口时补省略号。 */
export function extractSnippet(raw: string, query: string, radius = 16): Snippet | null {
  const text = raw.replace(/\s+/g, ' ').trim();
  const q = query.trim().toLowerCase();
  const idx = text && q ? text.toLowerCase().indexOf(q) : -1;
  if (idx < 0) return null;

  let l = idx;
  while (l > 0 && !END.test(text[l - 1])) l--;
  while (l < idx && text[l] === ' ') l++;

  let r = idx + q.length;
  while (r < text.length && !END.test(text[r])) r++;
  if (r < text.length && /[。！？.!?]/.test(text[r])) r++;

  const s = Math.max(l, idx - radius);
  const e = Math.min(r, idx + q.length + radius);
  return {
    before: (s > 0 ? '…' : '') + text.slice(s, idx),
    match: text.slice(idx, idx + q.length),
    after: text.slice(idx + q.length, e) + (e < text.length ? '…' : ''),
  };
}

/** 扫描正文生成「所属目录 + 文本 + 跳转节点」索引。 */
export function buildPostSearchIndex(prose: HTMLElement): SearchEntry[] {
  const entries: SearchEntry[] = [];
  const stack = ['', '', ''];
  const push = (section: string, raw: string | null, target: HTMLElement) => {
    const text = (raw ?? '').replace(/\s+/g, ' ').trim();
    if (text) entries.push({ section, text, lower: text.toLowerCase(), target });
  };

  for (const node of prose.querySelectorAll<HTMLElement>('h2,h3,h4,p,li,pre.astro-code,blockquote,td,th')) {
    const tag = node.tagName;
    if (tag[0] === 'H') {
      const lv = +tag[1] - 2;
      const title = (node.textContent ?? '').replace(/\s+/g, ' ').trim();
      push(stack.slice(0, lv).filter(Boolean).join(' / ') || '目录标题', title, node);
      stack[lv] = title;
      stack.fill('', lv + 1);
      continue;
    }
    const sec = stack.filter(Boolean).join(' / ') || '正文开头';
    if (tag === 'PRE') {
      const lines = node.querySelectorAll<HTMLElement>('.line');
      if (lines.length) for (const line of lines) push(sec, line.textContent, line);
      else push(sec, node.textContent, node);
    } else if (tag === 'BLOCKQUOTE') {
      if (!node.querySelector('p')) push(sec, node.textContent, node);
    } else if (tag === 'LI') {
      if (node.querySelector(':scope > p')) continue;
      let own = '';
      for (const c of node.childNodes) {
        if (c.nodeType === 3 || (c.nodeType === 1 && !NESTED.test((c as Element).tagName))) own += c.textContent ?? '';
      }
      push(sec, own, node);
    } else push(sec, node.textContent, node);
  }
  return entries;
}

/** 挂载文章页内搜索：输入即时筛选、展示目录路径与截断句、远距复用目录短滑跳转。 */
export function initPostSearch(root: HTMLElement, prose: HTMLElement): () => void {
  const doc = root.ownerDocument;
  const win = doc.defaultView;
  const pick = <T extends HTMLElement>(s: string) => root.querySelector<T>(`[data-post-search-${s}]`);
  const input = pick<HTMLInputElement>('input');
  const clearBtn = pick<HTMLButtonElement>('clear');
  const drop = pick('drop');
  const meta = pick('meta');
  const panel = pick('panel');
  const list = pick('results');
  if (!input || !meta || !list || !win) return () => {};

  const ac = new AbortController();
  const { signal } = ac;
  const entries = buildPostSearchIndex(prose);
  const motion = createAnchorMotion(doc, prose);
  const head = doc.querySelector<HTMLElement>('.post-body > .pagehead');
  const areas = head ? [head, prose] : [prose];
  let hitEl: HTMLElement | undefined;
  let timer = 0;

  const show = (v: boolean) => { if (panel) panel.hidden = !v; list.hidden = !v; };
  const clearHit = () => { win.clearTimeout(timer); hitEl?.classList.remove('post-search-hit'); hitEl = undefined; };
  const jumpTo = (target: HTMLElement) => {
    if (target.closest('.code-rest[hidden]')) target.closest('.code-holder')?.querySelector<HTMLButtonElement>('.code-fold-btn[aria-expanded="false"]')?.click();
    motion.jump(target, areas, behavior => {
      target.scrollIntoView({ behavior, block: 'center' });
      clearHit();
      (hitEl = target).classList.add('post-search-hit');
      timer = win.setTimeout(clearHit, 3600);
    });
  };
  const mk = <K extends keyof HTMLElementTagNameMap>(t: K, cls?: string, txt?: string) => {
    const el = doc.createElement(t);
    if (cls) el.className = cls;
    if (txt) el.textContent = txt;
    return el;
  };

  const render = () => {
    const q = input.value.trim();
    if (clearBtn) clearBtn.hidden = !q;
    list.replaceChildren();
    if (!q) { if (drop) drop.hidden = true; meta.hidden = true; meta.textContent = ''; return show(false); }
    if (drop) drop.hidden = false;
    const ql = q.toLowerCase();
    const hits: [SearchEntry, Snippet][] = [];
    for (const e of entries) {
      if (e.lower.includes(ql)) {
        const s = extractSnippet(e.text, q);
        if (s) hits.push([e, s]);
      }
    }
    meta.hidden = false;
    if (!hits.length) { meta.textContent = '未找到匹配内容'; return show(false); }
    meta.textContent = `共 ${hits.length} 处匹配` + (hits.length > MAX ? `（显示前 ${MAX} 处）` : '');
    const frag = doc.createDocumentFragment();
    for (const [e, s] of hits.slice(0, MAX)) {
      const li = mk('li');
      const btn = mk('button', 'post-search-item');
      btn.type = 'button';
      const line = mk('span', 'post-search-snippet');
      line.append(s.before, mk('mark', '', s.match), s.after);
      btn.append(mk('span', 'post-search-sec', e.section), line);
      btn.addEventListener('click', () => jumpTo(e.target), { signal });
      li.append(btn);
      frag.append(li);
    }
    list.append(frag);
    show(true);
  };

  input.addEventListener('input', render, { signal });
  input.addEventListener('keydown', ev => {
    if (ev.key === 'Escape' && input.value) { input.value = ''; render(); }
    else if (ev.key === 'Enter') {
      const first = list.querySelector<HTMLButtonElement>('.post-search-item');
      if (first) { ev.preventDefault(); first.click(); }
    }
  }, { signal });
  clearBtn?.addEventListener('click', () => { input.value = ''; render(); input.focus({ preventScroll: true }); }, { signal });
  win.addEventListener('wheel', motion.cancel, { signal, passive: true });
  win.addEventListener('touchmove', motion.cancel, { signal, passive: true });

  if (input.value.trim()) render();
  return () => { ac.abort(); motion.cancel(); clearHit(); };
}
