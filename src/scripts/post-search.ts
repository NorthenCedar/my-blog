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

const MAX_RESULTS = 60;
const SNIPPET_RADIUS = 16;
const SENTENCE_END = /[。！？；.!?\n]/;
const NESTED_BLOCKS = new Set(['UL', 'OL', 'PRE', 'BLOCKQUOTE', 'TABLE', 'DIV']);

/** 从一段文本里切出包含关键字的那一句，左右超出窗口时补省略号。 */
export function extractSnippet(raw: string, query: string, radius = SNIPPET_RADIUS): Snippet | null {
  const text = raw.replace(/\s+/g, ' ').trim();
  const q = query.trim().toLowerCase();
  if (!text || !q) return null;
  const idx = text.toLowerCase().indexOf(q);
  if (idx < 0) return null;

  let left = idx;
  while (left > 0 && !SENTENCE_END.test(text[left - 1])) left--;
  while (left < idx && text[left] === ' ') left++;

  let right = idx + q.length;
  while (right < text.length && !SENTENCE_END.test(text[right])) right++;
  if (right < text.length && /[。！？.!?]/.test(text[right])) right++;

  let sliceStart = left;
  let leadEllipsis = left > 0;
  if (idx - sliceStart > radius) {
    sliceStart = idx - radius;
    leadEllipsis = true;
  }

  let sliceEnd = right;
  let tailEllipsis = right < text.length;
  if (sliceEnd - (idx + q.length) > radius) {
    sliceEnd = idx + q.length + radius;
    tailEllipsis = true;
  }

  const before = (leadEllipsis ? '…' : '') + text.slice(sliceStart, idx);
  const match = text.slice(idx, idx + q.length);
  const after = text.slice(idx + q.length, sliceEnd) + (tailEllipsis ? '…' : '');
  return { before, match, after };
}

function ownInlineText(el: HTMLElement): string {
  let out = '';
  for (const child of el.childNodes) {
    if (child.nodeType === 3) out += child.textContent ?? '';
    else if (child.nodeType === 1 && !NESTED_BLOCKS.has((child as Element).tagName)) {
      out += (child as Element).textContent ?? '';
    }
  }
  return out;
}

/** 扫描正文生成「所属目录 + 文本 + 跳转节点」索引。 */
export function buildPostSearchIndex(prose: HTMLElement): SearchEntry[] {
  const entries: SearchEntry[] = [];
  const stack: [string, string, string] = ['', '', ''];
  const currentSection = () => stack.filter(Boolean).join(' / ') || '正文开头';
  const push = (section: string, raw: string, target: HTMLElement) => {
    const text = raw.replace(/\s+/g, ' ').trim();
    if (!text) return;
    entries.push({ section, text, lower: text.toLowerCase(), target });
  };

  for (const node of prose.querySelectorAll<HTMLElement>('h2,h3,h4,p,li,pre.astro-code,blockquote,td,th')) {
    const tag = node.tagName;
    if (tag === 'H2' || tag === 'H3' || tag === 'H4') {
      const level = Number(tag[1]) - 2;
      const title = (node.textContent ?? '').replace(/\s+/g, ' ').trim();
      const parent = stack.slice(0, level).filter(Boolean).join(' / ') || '目录标题';
      stack[level] = title;
      for (let i = level + 1; i < 3; i++) stack[i] = '';
      push(parent, title, node);
      continue;
    }
    const section = currentSection();
    if (tag === 'PRE') {
      const lines = node.querySelectorAll<HTMLElement>('.line');
      if (lines.length) {
        for (const line of lines) push(section, line.textContent ?? '', line);
      } else {
        push(section, node.textContent ?? '', node);
      }
      continue;
    }
    if (tag === 'BLOCKQUOTE') {
      if (node.querySelector('p')) continue;
      push(section, node.textContent ?? '', node);
      continue;
    }
    if (tag === 'LI') {
      if (node.querySelector(':scope > p')) continue;
      push(section, ownInlineText(node), node);
      continue;
    }
    push(section, node.textContent ?? '', node);
  }
  return entries;
}

/** 挂载文章页内搜索：输入即时筛选、展示目录路径与截断句、点击平滑跳转并展开折叠代码块。 */
export function initPostSearch(root: HTMLElement, prose: HTMLElement): () => void {
  const doc = root.ownerDocument;
  const win = doc.defaultView;
  const input = root.querySelector<HTMLInputElement>('[data-post-search-input]');
  const clearBtn = root.querySelector<HTMLButtonElement>('[data-post-search-clear]');
  const meta = root.querySelector<HTMLElement>('[data-post-search-meta]');
  const list = root.querySelector<HTMLElement>('[data-post-search-results]');
  if (!input || !meta || !list || !win) return () => {};

  const events = new AbortController();
  const { signal } = events;
  const entries = buildPostSearchIndex(prose);
  let hitEl: HTMLElement | undefined;
  let hitTimer = 0;

  const clearHighlight = () => {
    win.clearTimeout(hitTimer);
    hitEl?.classList.remove('post-search-hit');
    hitEl = undefined;
  };

  const jumpTo = (target: HTMLElement) => {
    // 若命中行位于已折叠的代码块中，先点击其展开按钮再定位。
    const folded = target.closest('.code-rest[hidden]');
    if (folded) {
      const foldBtn = target.closest('.code-holder')?.querySelector<HTMLButtonElement>('.code-fold-btn[aria-expanded="false"]');
      foldBtn?.click();
    }
    const reduced = win.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    target.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth', block: 'center' });
    clearHighlight();
    hitEl = target;
    target.classList.add('post-search-hit');
    hitTimer = win.setTimeout(clearHighlight, 1800);
  };

  const render = () => {
    const q = input.value.trim();
    if (clearBtn) clearBtn.hidden = !q;
    list.replaceChildren();
    if (!q) {
      meta.hidden = true;
      meta.textContent = '';
      list.hidden = true;
      return;
    }
    const qLower = q.toLowerCase();
    const matches: { entry: SearchEntry; snippet: Snippet }[] = [];
    for (const entry of entries) {
      if (!entry.lower.includes(qLower)) continue;
      const snippet = extractSnippet(entry.text, q);
      if (snippet) matches.push({ entry, snippet });
    }
    meta.hidden = false;
    if (!matches.length) {
      meta.textContent = '未找到匹配内容';
      list.hidden = true;
      return;
    }
    const shown = matches.slice(0, MAX_RESULTS);
    meta.textContent = matches.length > MAX_RESULTS
      ? `共 ${matches.length} 处匹配（显示前 ${MAX_RESULTS} 处）`
      : `共 ${matches.length} 处匹配`;
    const frag = doc.createDocumentFragment();
    for (const { entry, snippet } of shown) {
      const li = doc.createElement('li');
      const btn = doc.createElement('button');
      btn.type = 'button';
      btn.className = 'post-search-item';

      const sec = doc.createElement('span');
      sec.className = 'post-search-sec';
      sec.textContent = entry.section;

      const line = doc.createElement('span');
      line.className = 'post-search-snippet';
      if (snippet.before) line.append(doc.createTextNode(snippet.before));
      const mark = doc.createElement('mark');
      mark.textContent = snippet.match;
      line.append(mark);
      if (snippet.after) line.append(doc.createTextNode(snippet.after));

      btn.append(sec, line);
      btn.addEventListener('click', () => jumpTo(entry.target), { signal });
      li.append(btn);
      frag.append(li);
    }
    list.append(frag);
    list.hidden = false;
  };

  input.addEventListener('input', render, { signal });
  input.addEventListener('keydown', event => {
    if (event.key === 'Escape' && input.value) {
      input.value = '';
      render();
    } else if (event.key === 'Enter') {
      const first = list.querySelector<HTMLButtonElement>('.post-search-item');
      if (first) {
        event.preventDefault();
        first.click();
      }
    }
  }, { signal });
  clearBtn?.addEventListener('click', () => {
    input.value = '';
    render();
    input.focus();
  }, { signal });

  if (input.value.trim()) render();

  return () => {
    events.abort();
    clearHighlight();
  };
}
