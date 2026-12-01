import { onPage } from './page-lifecycle';

const BLOCKS = '.post-body .prose pre.astro-code';
const PREVIEW_LINES = 6;
const SYNC_BLOCKS = 6;
const BATCH_SIZE = 8;
const EXT: Record<string, string> = { python: 'py', javascript: 'js', typescript: 'ts', bash: 'sh', shell: 'sh', zsh: 'sh', powershell: 'ps1', markdown: 'md', rust: 'rs', 'c++': 'cpp' };

onPage(({ document, window, matchMedia, setTimeout, keep }) => {
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let nextId = 0;
  let live = true;
  keep(() => { live = false; });

  const yieldToMain = (): Promise<void> => {
    const win = window as Window & { scheduler?: { yield?: () => Promise<void> } };
    return typeof win.scheduler?.yield === 'function' ? win.scheduler.yield() : new Promise((r) => setTimeout(r, 0));
  };

  const mkBtn = (cls: string, tip: string) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = cls;
    b.setAttribute('aria-label', tip);
    b.title = tip;
    return b;
  };

  const enhance = (pre: HTMLPreElement) => {
    if (!pre.isConnected || pre.parentElement?.classList.contains('code-holder')) return;

    const holder = document.createElement('div');
    holder.className = 'code-holder';
    const bar = document.createElement('div');
    bar.className = 'code-bar';
    const langName = (pre.dataset.language || 'text').trim();
    const lang = document.createElement('span');
    lang.className = 'code-lang';
    lang.textContent = langName;
    const actions = document.createElement('div');
    actions.className = 'code-actions';

    const lines = pre.querySelectorAll(':scope > code > .line');
    if (lines.length > PREVIEW_LINES) {
      const lastVisible = lines[PREVIEW_LINES - 1];
      const rest = document.createElement('span');
      rest.className = 'code-rest';
      do {
        rest.id = `post-code-rest-${++nextId}`;
      } while (document.getElementById(rest.id));
      // 连同 Shiki 行间的换行符一起移动，展开和复制都保留原始换行与缩进。
      while (lastVisible.nextSibling) rest.append(lastVisible.nextSibling);
      lastVisible.after(rest);

      const toggle = mkBtn('code-fold-btn', '');
      toggle.setAttribute('aria-controls', rest.id);
      let expanded = false;
      let animation: Animation | undefined;
      const update = () => {
        rest.hidden = !expanded;
        rest.inert = !expanded;
        const tip = expanded ? '收起代码' : `展开全部（${lines.length} 行）`;
        toggle.textContent = expanded ? '收起' : '展开';
        toggle.setAttribute('aria-expanded', String(expanded));
        toggle.setAttribute('aria-label', tip);
        toggle.title = tip;
      };
      const finish = () => {
        if (!animation) return;
        rest.hidden = !expanded;
        animation.cancel();
        animation = undefined;
      };
      update();
      toggle.addEventListener('click', () => {
        const animate = !reduceMotion.matches && typeof pre.animate === 'function';
        const from = animate ? pre.offsetHeight : 0;
        finish();
        expanded = !expanded;
        update();
        if (!animate) return;
        const to = pre.offsetHeight;
        if (from === to) return;

        rest.hidden = false;
        const motion = pre.animate(
          { height: [`${from}px`, `${to}px`] },
          { duration: expanded ? 460 : 380, easing: 'cubic-bezier(.38,.08,.24,1)', fill: 'both' },
        );
        animation = motion;
        motion.onfinish = () => { if (animation === motion) finish(); };
      });
      reduceMotion.addEventListener('change', finish);
      keep(finish);
      actions.append(toggle);
    }

    const download = mkBtn('code-download-btn', '下载代码');
    download.addEventListener('click', () => {
      const k = langName.toLowerCase();
      const ext = EXT[k] ?? (/^[a-z0-9]{1,4}$/.test(k) ? k : 'txt');
      const url = URL.createObjectURL(new Blob([pre.textContent ?? ''], { type: 'text/plain;charset=utf-8' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = `code.${ext}`;
      document.body.append(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    });

    const copy = mkBtn('copy-btn', '复制代码');
    let copyTimer = 0;
    copy.addEventListener('click', () => {
      navigator.clipboard.writeText(pre.textContent ?? '').then(() => {
        window.clearTimeout(copyTimer);
        copy.classList.add('is-copied');
        copy.setAttribute('aria-label', '已复制');
        copy.title = '已复制';
        copyTimer = setTimeout(() => {
          copy.classList.remove('is-copied');
          copy.setAttribute('aria-label', '复制代码');
          copy.title = '复制代码';
        }, 1200);
      });
    });

    actions.append(download, copy);
    bar.append(lang, actions);
    pre.replaceWith(holder);
    holder.append(bar, pre);
  };

  const pres = [...document.querySelectorAll<HTMLPreElement>(BLOCKS)];
  const syncCount = Math.min(SYNC_BLOCKS, pres.length);
  for (let i = 0; i < syncCount; i++) enhance(pres[i]);

  if (pres.length > syncCount) {
    // 长文章首屏外代码块分批处理，避免切页瞬间连续改写几十段代码把主线程卡住。
    void (async () => {
      for (let i = syncCount; i < pres.length && live; i++) {
        if ((i - syncCount) % BATCH_SIZE === 0) {
          await yieldToMain();
          if (!live) return;
        }
        enhance(pres[i]);
      }
    })();
  }
}, BLOCKS);
