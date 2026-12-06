import { prefersReducedMotion, shouldAnimate } from './rl-core';
import { bucketize, envelope, ticks, pickUnit, toNotes, bucketAt, fmtAt, type Note, type Bin, type Unit } from './voiceprint-core';
import { onPage } from './page-lifecycle';
onPage(({document, window, addEventListener}) => {
/* =============================================================================
 * 留言页 · 声纹带 VOICEPRINT —— 控制器（2026-10-14）
 *
 * 把 `comments.ts` 送来的留言流画成一条波形带。**排布数学全在 voiceprint-core**，
 * 本文件只管"取到数据 → 画出来 / 响应控件"，一行几何计算都不在这里。
 *
 * ★★★ 降级链：不是"装个弱的"，是**根本不注册**。
 *   装置那一档的四个前提 —— 页面有标记 / 允许动效 / 节点齐全 / 拿到了数据 —— 缺一个就安静退出，
 *   页面留在 Voiceprint.astro 的静态形态上（一条平的线 + 一句说明）。
 *     ④ 接口失败时事件压根没来，所以「没画」是**默认状态**，不是需要额外分支去挡的异常。
 *   ⚠️ 绝不用 `hidden` 做门控：站内踩过（`hidden` = display:none ⇒ 尺寸恒 0 ⇒
 *     永远画不出第一帧）。本装置用 SVG + viewBox，本身也不依赖任何测量。
 *   ⚠️ 也**零 rAF**：波形是一次性画完的确定图形（照准星那台的路子），
 *     所以减少动效档与无头截图都给得出确定性结果。
 *
 * ★★ 控件与装置分开注册：**排序不是动效**，减少动效的用户一样要能用；
 *   声纹带的时间窗在 reduce 下没有作用对象，由 CSS 把整组撤掉。
 *
 * 数据来源：`comments.ts` 的 `CustomEvent('voiceprint' / 'voiceprint:new')`。
 *   本文件**不 fetch**、不轮询、不观察 DOM —— 那三样都会与留言列表抢主线程，
 *   而且"DOM 变了"不是"留言成功了"的可靠信号。
 */
(() => {
  const root = document.querySelector<HTMLElement>('[data-voiceprint]');
  const list = document.querySelector<HTMLElement>('[data-list]');
  if (!root && !list) return;

  const animate = shouldAnimate(prefersReducedMotion());
  const NS = 'http://www.w3.org/2000/svg';
  /* viewBox 是 0 0 1000 100；`preserveAspectRatio="none"` 把它拉满版心。
     这几个常数是 **viewBox 坐标**，不是像素 —— 它们与实际宽高无关，改版心不会走形。 */
  /* viewBox 是 0 0 1000 100；`preserveAspectRatio="none"` 把它拉满版心。
   这几个常数是 **viewBox 坐标**，不是像素 —— 它们与实际宽高无关，改版心不会走形。
   ★ TOP 是峰值**上方**的留白（站主 2026-10-14：波形顶到带上缘时会贴着上面那行标题，
   12 改到 18）。SPAN 是波形实际可用的纵向跨度，两者之和 < H。 */
const W = 1000, H = 100, TOP = 18, SPAN = 68, SAMPLES = 240;
  const DAY = 86400000;

  let notes: Note[] = [];
  let windowed: Note[] = [];   // 当前时间窗筛出来的那些
  let windowDays = 0;          // 0 = 全部
  let curV: number[] | null = null; // 当前已绘波形采样，用于时间窗切换与新留言平滑形变
  let waveRaf = 0;

  const cancelWaveAnim = () => {
    if (waveRaf && typeof window.cancelAnimationFrame === 'function') {
      window.cancelAnimationFrame(waveRaf);
    }
    waveRaf = 0;
  };
  window.addEventListener('pagehide', cancelWaveAnim);

  const pathOf = (vals: number[]) => {
    let d = '';
    for (let i = 0; i < vals.length; i++) {
      const x = (i / (SAMPLES - 1)) * W;
      const y = H - TOP - vals[i] * SPAN;
      d += (i === 0 ? 'M' : 'L') + x.toFixed(1) + ' ' + y.toFixed(1);
    }
    return d;
  };

  /** 把波形从当前形状平滑形变到目标采样数组（时间窗切换与新留言增加共用）。 */
  const morphWave = (nextV: number[]) => {
    if (!wave) return;
    cancelWaveAnim();
    const canRaf = animate && typeof window.requestAnimationFrame === 'function';
    if (!curV || !canRaf) {
      curV = nextV.slice();
      wave.setAttribute('d', pathOf(curV));
      return;
    }
    const fromV = curV.slice();
    const start = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const DUR = 420;
    const step = (ts: number) => {
      const now = Number.isFinite(ts) ? ts : (typeof performance !== 'undefined' ? performance.now() : Date.now());
      const p = Math.max(0, Math.min(1, (now - start) / DUR));
      const k = 1 - (1 - p) ** 3;
      const frame = curV ?? fromV.slice();
      for (let i = 0; i < SAMPLES; i++) {
        frame[i] = fromV[i] + (nextV[i] - fromV[i]) * k;
      }
      curV = frame;
      wave.setAttribute('d', pathOf(frame));
      if (p < 1) {
        waveRaf = window.requestAnimationFrame(step);
      } else {
        curV = nextV.slice();
        waveRaf = 0;
      }
    };
    waveRaf = window.requestAnimationFrame(step);
  };

  /** 取时间窗。★ 参照点是**今天**，不是"最新一条留言"。
   *  一开始写的是后者 ⇒ 最新那条永远落在窗口内 ⇒ "这段时间还没有人留言"
   *  成了**永远走不到的死代码**，而"最近 30 天没人来"恰恰是最该被说出口的一句话。
   *  ⇒ 用今天做参照点，窗口就可能真的空，而空的时候我们照实说。 */
  const applyWindow = () => {
    if (windowDays === 0) { windowed = notes.slice(); return; }
    const cut = Date.now() - windowDays * DAY;
    windowed = notes.filter((n) => {
      const t = Date.parse(n.createdAt);
      return Number.isFinite(t) && t >= cut;
    });
  };

  /* ---------- 装置本体（四个前提缺一不可）---------- */
  const wave = root?.querySelector<SVGPathElement>('[data-vp-wave]');
  const replies = root?.querySelector<SVGGElement>('[data-vp-replies]');
  const axis = root?.querySelector<HTMLElement>('[data-vp-axis]');
  const read = root?.querySelector<HTMLElement>('[data-vp-read]');
  const cursor = root?.querySelector<SVGLineElement>('[data-vp-cursor]');
  const svg = root?.querySelector<SVGSVGElement>('[data-vp-svg]');
  const live = Boolean(root && wave && replies && axis && read && animate);

  const day = (t: number) => {
    const d = new Date(t);
    return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`;
  };

  const draw = () => {
    if (!live || !wave || !replies || !axis || !read) return;
    /* ★ 每次重画**先摘掉**就绪态，再看要不要重新挂。
       只加不摘的话：从"有数据"切到"空窗口"（或从有到无）时，静态平线会继续隐身、
       屏幕上留着**上一条波形** —— 读数说"这段时间没人留言"、画面却还在讲旧故事。
       （这条是测试先抓出来的，不是想出来的。） */
    root?.classList.remove('is-ready');
    const win = windowDays === 0 ? '全部' : `近 ${windowDays} 天`;
    if (windowed.length === 0) {
      /* 窗口是空的也要说清**是哪一段**是空的 —— 只说"还没有人留言"，
         访客会不知道自己刚才点的是哪个窗口。 */
      if (curV) morphWave(new Array<number>(SAMPLES).fill(0));
      read.textContent = `${win} · ${windowDays === 0 ? '还没有人留言。' : '这段时间还没有人留言。'}`;
      return;
    }
    let lo = Infinity, hi = -Infinity;
    for (const n of windowed) {
      const t = Date.parse(n.createdAt);
      if (!Number.isFinite(t)) continue;
      if (t < lo) lo = t;
      if (t > hi) hi = t;
    }
    if (!Number.isFinite(lo)) { read.textContent = '还没有可读的留言时间。'; return; }

    const spanDays = (hi - lo) / DAY;
    const bins = bucketize(windowed, spanDays);
    const v = envelope(bins, SAMPLES);
    const t0 = bins[0].start;
    const span = Math.max(1, bins[bins.length - 1].end - t0);
    const xOf = (i: number) => (i / (SAMPLES - 1)) * W;

    /* 波形：包络点平滑形变到新采样序列；稀疏时是两个小包、密集时是一条起伏的带 ——
       时间窗切换或新留言追加时沿 240 采样点连续过渡，不再硬切。 */
    morphWave(v);

    /* 回复刻度：每个"有人回应"的桶画一根短竖。★ 每次重画先清空，
       否则新留言进来时旧刻度会累积。 */
    replies.replaceChildren();
    for (const b of bins) {
      if (b.replies <= 0) continue;
      const i = Math.round((((b.start + b.end) / 2) - t0) / span * (SAMPLES - 1));
      const line = document.createElementNS(NS, 'line');
      line.setAttribute('x1', xOf(i).toFixed(1));
      line.setAttribute('x2', xOf(i).toFixed(1));
      line.setAttribute('y1', String(H - TOP + 6));
      line.setAttribute('y2', String(H + 2));
      replies.appendChild(line);
    }

    /* 时间刻度用 **HTML**（绝对定位 + left 百分比），不是 SVG <text>。
       波形那条 SVG 用 `preserveAspectRatio="none"` 压扁 viewBox ⇒ 里面的文字会被纵向压变形，
       2026-10-14 的目检截图里就是这样：标签与波形互相穿过。 */
    axis.replaceChildren();
    for (const t of ticks(bins, pickUnit(spanDays))) {
      const el = document.createElement('span');
      el.style.left = `${(((t.at - t0) / span) * 100).toFixed(2)}%`;
      el.textContent = t.label;
      axis.appendChild(el);
    }
    binsRef = bins; unitRef = pickUnit(spanDays);

    /* ★ 读数必须诚实：接口有 LIMIT 200，所以这里说的是"**最近** N 条"，
       不是全站留言总量。没有留言的日子是一条平的线，而不是被抹掉。 */
    const top = windowed.reduce((n, x) => n + (x.isReply ? 0 : 1), 0);
    const rep = windowed.length - top;
    read.textContent = `${win} · ${windowed.length} 条 · ${top} 条留言 · ${rep} 条回应 · ${day(lo)} — ${day(hi)}`;
    root?.classList.add('is-ready');
    /* 游标只在波形范围内有效 ⇒ 换了一屏数据（时间窗/新留言）之后要重新对齐。 */
    if (!pinned) paintCursor(0);
  };

  /* ===== 悬停游标 + 点一下钉住（2026-10-14 §6.80.2）=====
     ★ 零 rAF：两个动作都只是「挪一根线 + 改一行字」。
     ★ **只读**：游标在场时波形路径的 `d` 一个字都不动（门闩逐字比对）。
     ★ 游标下标用 core 的 `bucketAt` ⇒ 与波形**同一个坐标系**，不会对不上。 */
  let binsRef: Bin[] = [];
  let unitRef: Unit = 'day';
  let pinned = false;      // 钉住态：钉住后指针移开也不动
  let hoverF = 0;          // 当前游标位置（0..1）

  const paintCursor = (f: number) => {
    hoverF = f;
    if (!cursor || !svg) return;
    cursor.setAttribute('x1', (f * W).toFixed(1));
    cursor.setAttribute('x2', (f * W).toFixed(1));
    cursor.setAttribute('opacity', '1');
  };

  const hideCursor = () => { cursor?.setAttribute('opacity', '0'); };

  /** 按 f 读那附近的留言数，写进读数行。读不到就还原成总览。 */
  const readAt = (f: number) => {
    if (!read || binsRef.length === 0) return;
    const i = bucketAt(f * W, 0, W, binsRef.length);
    const b = binsRef[i];
    if (!b) return;
    const near = b.notes + b.replies;
    read.textContent = near > 0
      ? `${fmtAt(b.start, unitRef)} · 附近 ${near} 条（${b.notes} 条留言 · ${b.replies} 条回应）`
      : `${fmtAt(b.start, unitRef)} · 附近没有人留言`;
  };

  if (live && svg && cursor) {
    const box = () => svg.getBoundingClientRect();
    const onMove = (e: Event) => {
      if (pinned) return;
      const ev = e as PointerEvent;
      const r = box();
      /* 指针上下离开波形带 ⇒ 收游标、还原读数。
         ★ 用 `top + height` 而**不是** `r.bottom`：后者在部分实现里不给，
           于是比较永远与 undefined 进行、这一分支等于死代码（替身一咬住就现形）。 */
      if (ev.clientY < r.top || ev.clientY > r.top + r.height) { hideCursor(); return; }
      const f = bucketAt(ev.clientX - r.left, 0, r.width, 1000) / 999;
      paintCursor(Math.max(0, Math.min(1, f)));
      readAt(hoverF);
    };
    const onClick = (e: Event) => {
      const ev = e as MouseEvent;
      if (pinned) { pinned = false; svg.removeAttribute('data-pinned'); hideCursor(); receive(); return; }
      const r = box();
      if (ev.clientX < r.left || ev.clientX > r.right) return;
      pinned = true;
      svg.setAttribute('data-pinned', '1');
      onMove(e);
    };
    svg.addEventListener('pointermove', onMove);
    svg.addEventListener('pointerleave', () => { if (!pinned) hideCursor(); });
    svg.addEventListener('click', onClick);
  }

  const receive = () => { applyWindow(); draw(); };

  if (live) {
    window.addEventListener('voiceprint', (e) => {
      /* ★ 事件带的是**接口原样两张表**，摊平成一维是本装置的事 ——
         `comments.ts` 是文章页共用的，在那里 import core 会把整台装置拖进每篇文章的包
         （实测文章页 JS 超预算 1008 字节）。 */
      const d = (e as CustomEvent<{ comments?: Note[]; replies?: Note[] }>).detail;
      notes = toNotes(d?.comments ?? [], d?.replies ?? []);
      receive();
    });
    window.addEventListener('voiceprint:new', (e) => {
      const note = (e as CustomEvent<{ note: Note }>).detail?.note;
      if (!note) return;
      notes = [...notes, note];
      receive();
    });
  }

  /* ---------- 控件 ①：留言列表排序（无条件可用）---------- */
  /* ★ 只**重排现有节点**（appendChild），不重建 DOM ⇒ 每张 li 上已经展开的回复表单、
     正在输入的回复内容全都还在。重建 DOM 会把这些状态全丢掉。
     ★ 排序键用 `data-id`（接口的自增主键）而不是"保存一份原始顺序快照"：
       留言是 `prepend` 进列表的，快照会过期，新留言就会排到错的位置。
     ★ 动效复用归档页「倒序/正序」同款 280ms power2.inOut FLIP 位移过渡（零额外依赖）。 */
  const sortAnims = new Set<Animation>();
  const cancelSortAnims = () => {
    for (const a of sortAnims) a.cancel();
    sortAnims.clear();
  };
  window.addEventListener('pagehide', cancelSortAnims);

  const flipSort = (items: HTMLElement[], target: HTMLElement[], reorder: () => void) => {
    const canFlip =
      animate &&
      target.some((el, i) => el !== items[i]) &&
      typeof items[0]?.getBoundingClientRect === 'function' &&
      typeof items[0]?.animate === 'function';
    const before = canFlip ? new Map(items.map((el) => [el, el.getBoundingClientRect().top])) : null;
    if (canFlip) cancelSortAnims();
    reorder();
    if (!before) return;
    const vh = typeof window.innerHeight === 'number' && window.innerHeight > 0 ? window.innerHeight : 900;
    const limit = vh * 0.85;
    for (const el of target) {
      const oldTop = before.get(el);
      if (oldTop === undefined) continue;
      const box = el.getBoundingClientRect();
      const inView = (oldTop < vh + 100 && oldTop + box.height > -100) || (box.top < vh + 100 && box.bottom > -100);
      const dy = oldTop - box.top;
      if (!inView || Math.abs(dy) < 0.5) continue;
      const clamped = Math.max(-limit, Math.min(limit, dy));
      const anim = el.animate(
        [{ transform: `translate3d(0, ${clamped}px, 0)` }, { transform: 'translate3d(0, 0, 0)' }],
        { duration: 280, easing: 'cubic-bezier(0.45, 0, 0.55, 1)' },
      );
      sortAnims.add(anim);
      anim.onfinish = () => sortAnims.delete(anim);
      anim.oncancel = () => sortAnims.delete(anim);
    }
  };

  const sortBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-vp-sort]'));
  for (const b of sortBtns) {
    b.addEventListener('click', () => {
      if (!list) return;
      const asc = b.dataset.vpSort === 'asc';
      const key = (n: Element) => Number((n as HTMLElement).dataset.id ?? 0);
      const items = Array.from(list.children) as HTMLElement[];
      const target = items.slice().sort((x, y) => (asc ? key(x) - key(y) : key(y) - key(x)));
      flipSort(items, target, () => {
        for (const n of target) list.appendChild(n);
      });
      for (const o of sortBtns) o.setAttribute('aria-pressed', String(o === b));
    });
  }

  /* ---------- 控件 ②：声纹带时间窗 ---------- */
  const winBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-vp-window]'));
  for (const b of winBtns) {
    b.addEventListener('click', () => {
      windowDays = b.dataset.vpWindow === 'all' ? 0 : Number(b.dataset.vpWindow) || 0;
      for (const o of winBtns) o.setAttribute('aria-pressed', String(o === b));
      receive();
    });
  }
})();
});
