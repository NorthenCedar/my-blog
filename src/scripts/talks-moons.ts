/**
 * 说说页互动层：
 *   ① 写实 3D 月相行波底纹（.float-plate canvas）：
 *      · 27 枚月亮位置固定于原图 ∞ 闭环，离屏预烘 64 帧带月海暗斑、环形山坑洼、
 *        明暗交界线地形起伏与暗面球体微弱边缘的 3D 月球图集，滚动时帧间平滑插值；
 *      · 仅随页面上下滚动沿 ∞ 环缓慢传递圆缺波，静止时完全停稳不自主晃动并停跑 rAF；
 *      · 开始滚动时缓亮并维持高亮平台，停滚后缓缓回落至基础墨量。
 *   ② 轻量流墨时间轨（ol.talks[data-talks-rail]）：
 *      · 进度与全页滚动比例严格连续映射（0 → 1 无末端跳变），墨线触及节点即点亮。
 */

const DESIGN_W = 1317;
const DESIGN_H = 563;
const TAU = Math.PI * 2;

/** 27 枚固定月亮：[cx, cy, r, tiltDeg]（1317×563 设计坐标系，以 (658.5, 281.5) 为精确中心沿 ∞ 闭环对称排布）。 */
export const MOON_RING: ReadonlyArray<readonly [number, number, number, number]> = [
  // 中心交叉 → 右下弧 → 最右 → 右上弧 → 回到中心
  [658.5, 281.5, 45, -14],
  [742, 362, 44, -12],
  [834, 420, 43, -8],
  [932, 454, 43, -3],
  [1030, 456, 42, 4],
  [1120, 420, 42, 10],
  [1186, 352, 42, 14],
  [1213, 258, 43, 12],
  [1168, 166, 42, 6],
  [1086, 114, 42, -2],
  [988, 98, 42, -8],
  [892, 116, 42, -12],
  [804, 156, 42, -14],
  [730, 208, 41, -14],
  // 中心交叉 → 左下弧 → 最左 → 左上弧 → 回到中心
  [587, 355, 41, -14],
  [513, 407, 42, -10],
  [425, 447, 42, -4],
  [329, 465, 42, 2],
  [231, 449, 42, 8],
  [149, 397, 42, 14],
  [104, 305, 43, 12],
  [131, 211, 43, 4],
  [197, 143, 43, -4],
  [287, 107, 43, -10],
  [385, 109, 44, -14],
  [483, 143, 44, -16],
  [575, 201, 45, -16],
];

/** 滚动转行波相位的灵敏度（弧度 / px）：从容缓慢，滚约 8700px 绕 ∞ 闭环一圈。 */
const SCROLL_PHASE_PER_PX = 0.00072;
/** 静止时不自主流动（站主明确要求平时不动）。 */
const IDLE_OMEGA = 0;
/** 常态基础亮度倍率（3D 月表含月海与坑洼明暗，略抬基线以保证亮/暗常态都清晰可读）。 */
const BRIGHT_BASE = 1.55;
/** 滚动期间保持的亮度倍率增幅（1.55 → 2.35，平滑抬亮并在连续滚轮间稳住）。 */
const BRIGHT_GAIN = 0.8;
/** 判定仍在滚动的防抖窗口（毫秒）：覆盖滚轮逐格间隔，彻底消除一格一闪。 */
const SCROLL_HOLD_MS = 560;
/** 缓亮 / 缓暗的指数时间常数（秒）。 */
const BRIGHT_TAU_UP = 0.34;
const BRIGHT_TAU_DOWN = 0.9;
/** 行波追随滚动目标相位的平滑时间常数（秒）。 */
const WAVE_TAU = 0.22;

/** 预烘 3D 月球相册图集：64 帧（每 5.625° 一帧，8×8 排布，单帧 96×96）。 */
const ATLAS_FRAMES = 64;
const ATLAS_COLS = 8;
const CELL_SIZE = 96;

/** 确定性整数哈希（零 Math.random，确保每次加载月球地形完全一致）。 */
function hash(i: number): number {
  let x = Math.imul(i ^ 0x9e3779b9, 0x85ebca6b);
  x ^= x >>> 13;
  x = Math.imul(x, 0xc2b2ae35);
  x ^= x >>> 16;
  return (x >>> 0) / 4294967296;
}

function vnoise(x: number, y: number, seed: number): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const h = (a: number, b: number) => hash(a * 374761393 + b * 668265263 + seed * 1442695041);
  return (
    (h(xi, yi) * (1 - u) + h(xi + 1, yi) * u) * (1 - v) +
    (h(xi, yi + 1) * (1 - u) + h(xi + 1, yi + 1) * u) * v
  );
}

function fbm(x: number, y: number, seed: number): number {
  return (
    vnoise(x, y, seed) * 0.5 +
    vnoise(x * 2.07, y * 2.07, seed + 17) * 0.27 +
    vnoise(x * 4.21, y * 4.21, seed + 53) * 0.14 +
    vnoise(x * 8.63, y * 8.63, seed + 97) * 0.09
  );
}

function smoothstep(e0: number, e1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
}

type MoonField = {
  size: number;
  sx: Float32Array;
  sy: Float32Array;
  sz: Float32Array;
  bx: Float32Array;
  by: Float32Array;
  bz: Float32Array;
  h: Float32Array;
  alb: Float32Array;
  edge: Float32Array;
};

/** 预计算真实月球球面法线、环形山高程与月海反照率场。 */
function buildMoonField(size: number): MoonField {
  const half = size / 2;
  const R = half - 2;

  // 稀疏大中型主环形山 + 细密微坑，模拟真实月表坑洼与山脊
  const craters: Array<[number, number, number, number, number]> = [
    [-0.18, 0.54, 0.15, 0.24, 0.09],
    [-0.28, -0.1, 0.14, 0.22, 0.08],
    [0.34, -0.26, 0.12, 0.2, 0.075],
    [0.24, 0.34, 0.11, 0.18, 0.07],
    [-0.48, 0.2, 0.1, 0.18, 0.07],
    [0.08, -0.46, 0.11, 0.18, 0.07],
    [-0.02, 0.18, 0.09, 0.16, 0.06],
    [0.48, 0.08, 0.095, 0.17, 0.065],
  ];
  for (let i = 0; i < 42; i++) {
    const ang = hash(i * 11 + 3) * TAU;
    const rad = Math.sqrt(hash(i * 11 + 5)) * 0.88;
    const cx = Math.cos(ang) * rad;
    const cy = Math.sin(ang) * rad;
    const cr = 0.024 + Math.pow(hash(i * 11 + 7), 1.8) * 0.07;
    const depth = 0.1 + hash(i * 11 + 9) * 0.12;
    craters.push([cx, cy, cr, depth, depth * 0.38]);
  }

  const heightAt = (nx: number, ny: number): number => {
    let h = (fbm(nx * 5.2 + 7.1, ny * 5.2 + 3.4, 19) - 0.5) * 0.18;
    for (let i = 0; i < craters.length; i++) {
      const [cx, cy, cr, depth, rim] = craters[i];
      const dx = nx - cx;
      const dy = ny - cy;
      if (Math.abs(dx) > cr * 1.4 || Math.abs(dy) > cr * 1.4) continue;
      const d = Math.hypot(dx, dy) / cr;
      if (d < 1.35) {
        if (d < 0.82) {
          const t = d / 0.82;
          h -= depth * (1 - t * t * t);
        } else {
          const t = (d - 0.82) / 0.53;
          h += rim * Math.sin(t * Math.PI) * (1 - t * 0.45);
        }
      }
    }
    return h;
  };

  const count = size * size;
  const sx = new Float32Array(count);
  const sy = new Float32Array(count);
  const sz = new Float32Array(count);
  const bx = new Float32Array(count);
  const by = new Float32Array(count);
  const bz = new Float32Array(count);
  const hArr = new Float32Array(count);
  const alb = new Float32Array(count);
  const edge = new Float32Array(count);
  const eps = 1.6 / R;

  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      const idx = py * size + px;
      const x = (px + 0.5 - half) / R;
      const y = (py + 0.5 - half) / R;
      const r2 = x * x + y * y;
      const dist = Math.sqrt(r2);
      const e = Math.max(0, Math.min(1, (1 - dist) * R * 0.85 + 0.5));
      edge[idx] = e;
      if (e <= 0) continue;

      const z = Math.sqrt(1 - Math.min(0.999, r2));
      sx[idx] = x;
      sy[idx] = y;
      sz[idx] = z;

      // 球面等距投影，让临近边缘的环形山呈现自然透视压扁
      const u = Math.asin(Math.max(-0.999, Math.min(0.999, x))) * 0.78;
      const v = Math.asin(Math.max(-0.999, Math.min(0.999, y))) * 0.78;

      const hC = heightAt(u, v);
      const hL = heightAt(u - eps, v);
      const hR = heightAt(u + eps, v);
      const hU = heightAt(u, v - eps);
      const hD = heightAt(u, v + eps);
      hArr[idx] = hC;

      const bump = 0.28;
      const gx = ((hR - hL) / (2 * eps)) * bump;
      const gy = ((hD - hU) / (2 * eps)) * bump;
      const nx = x - gx;
      const ny = y - gy;
      const inv = 1 / Math.hypot(nx, ny, z);
      bx[idx] = nx * inv;
      by[idx] = ny * inv;
      bz[idx] = z * inv;

      // 月海暗斑（玄武岩盆地）与高地微尘反照率
      const m1 = fbm(u * 2.1 + 1.8, v * 2.1 + 2.7, 41);
      const m2 = fbm(u * 3.6 + 5.2, v * 3.6 + 0.9, 67);
      const bias =
        Math.exp(-((u + 0.16) ** 2 + (v + 0.18) ** 2) * 2.4) * 0.22 +
        Math.exp(-((u - 0.3) ** 2 + (v + 0.08) ** 2) * 3.2) * 0.18;
      const maria = smoothstep(0.46, 0.72, m1 * 0.72 + m2 * 0.28 + bias);
      const grain = fbm(u * 10.5 + 3.1, v * 10.5 + 8.4, 103);
      const ejecta = Math.max(-0.14, Math.min(0.18, hC * 0.55));
      alb[idx] = Math.max(0.3, Math.min(1, 0.94 - maria * 0.48 + (grain - 0.5) * 0.18 + ejecta));
    }
  }
  return { size, sx, sy, sz, bx, by, bz, h: hArr, alb, edge };
}

/** 将 64 帧真实月球月相预烘到离屏图集：近黑纯墨 RGB + alpha 承载全部 3D 明暗与坑洼起伏，
 *  配合父层 --plate-filter-ink 在亮色呈版画墨调、暗色自动转暖铜橙辉光。 */
function buildMoonAtlas(): HTMLCanvasElement | null {
  const rows = Math.ceil(ATLAS_FRAMES / ATLAS_COLS);
  const atlas = document.createElement('canvas');
  atlas.width = ATLAS_COLS * CELL_SIZE;
  atlas.height = rows * CELL_SIZE;
  const ctx = atlas.getContext('2d');
  if (!ctx) return null;

  const field = buildMoonField(CELL_SIZE);
  const { size, sx, sy, sz, bx, by, bz, h, alb, edge } = field;
  const imgData = ctx.createImageData(size, size);
  const data = imgData.data;

  for (let f = 0; f < ATLAS_FRAMES; f++) {
    const phi = (f / ATLAS_FRAMES) * TAU;
    const lx = -Math.sin(phi);
    const ly = -0.1 * Math.sin(phi);
    const lz = Math.cos(phi);
    const linv = 1 / Math.hypot(lx, ly, lz);
    const Lx = lx * linv;
    const Ly = ly * linv;
    const Lz = lz * linv;

    for (let i = 0; i < size * size; i++) {
      const e = edge[i];
      const o = i * 4;
      if (e <= 0) {
        data[o + 3] = 0;
        continue;
      }
      // 1. 球体大明暗界线叠加环形山高程，使山脊在交界线外缘探出受光
      const macroDot = sx[i] * Lx + sy[i] * Ly + sz[i] * Lz + h[i] * 0.26;
      const shadowGate = smoothstep(-0.04, 0.16, macroDot);

      // 2. Lommel-Seeliger 月表散射 + 掠射环形山凹凸对比（抬升受光区对比，保留月海与坑洼层次）
      const microDot = bx[i] * Lx + by[i] * Ly + bz[i] * Lz;
      const grazingBoost = 1 + (1 - Math.abs(macroDot)) * 0.65;
      const microLight = Math.max(0, microDot);
      const ls = microLight / (microLight + 0.3 * Math.max(0.14, sz[i]));
      const lit = shadowGate * Math.pow(ls, 0.66) * (0.9 + 0.28 * Math.min(1.4, grazingBoost * microLight));

      // 3. 暗面完全透明融入背景（零灰光），仅在受光面边缘保留细腻球形亮缘
      const rim = Math.pow(1 - sz[i], 3.8) * 0.14 * shadowGate;
      const lum = Math.min(1, lit * (0.3 + 0.86 * alb[i]) + rim);
      data[o] = 22;
      data[o + 1] = 22;
      data[o + 2] = 21;
      data[o + 3] = Math.round(lum * e * 255);
    }

    const col = f % ATLAS_COLS;
    const row = (f - col) / ATLAS_COLS;
    ctx.putImageData(imgData, col * CELL_SIZE, row * CELL_SIZE);
  }
  return atlas;
}

let cachedAtlas: HTMLCanvasElement | null = null;

export function initTalksMoons(): () => void {
  const cleanups: Array<() => void> = [];
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const narrow = window.matchMedia('(max-width: 767px)');

  /* ── 一、轻量流墨时间轨（与全页滚动比例连续映射，末端无跳变） ── */
  const list = document.querySelector<HTMLElement>('[data-talks-rail]');
  if (list) {
    const items = [...list.querySelectorAll<HTMLElement>(':scope > .talk')];
    if (items.length) {
      list.setAttribute('data-rail-ready', '');
      let railRaf = 0;

      const updateRail = () => {
        railRaf = 0;
        const vh = window.innerHeight || 800;
        const maxScroll = Math.max(0, document.documentElement.scrollHeight - vh);
        const progress = maxScroll > 1 ? Math.max(0, Math.min(1, window.scrollY / maxScroll)) : 1;
        list.style.setProperty('--ink-progress', progress.toFixed(4));

        const firstTop = items[0].getBoundingClientRect().top;
        const lastTop = items[items.length - 1].getBoundingClientRect().top;
        const span = Math.max(1, lastTop - firstTop);

        let currentIndex = 0;
        let bestDist = Infinity;
        for (let i = 0; i < items.length; i++) {
          const pos = items.length === 1 ? 0 : (items[i].getBoundingClientRect().top - firstTop) / span;
          const reached = progress >= pos - 0.005;
          items[i].toggleAttribute('data-read', reached);
          const dist = Math.abs(progress - pos);
          if (dist < bestDist) {
            bestDist = dist;
            currentIndex = i;
          }
        }
        for (let i = 0; i < items.length; i++) {
          items[i].toggleAttribute('data-current', i === currentIndex);
        }
      };

      const scheduleRail = () => {
        if (!railRaf) railRaf = window.requestAnimationFrame(updateRail);
      };

      const onTimeClick = (e: Event) => {
        const timeEl = (e.target as Element | null)?.closest('.talk > time');
        const talk = timeEl?.parentElement;
        if (!talk || !list.contains(talk)) return;
        talk.scrollIntoView({ behavior: reduce.matches ? 'auto' : 'smooth', block: 'center' });
      };

      updateRail();
      window.addEventListener('scroll', scheduleRail, { passive: true });
      window.addEventListener('resize', scheduleRail, { passive: true });
      list.addEventListener('click', onTimeClick);
      cleanups.push(() => {
        if (railRaf) window.cancelAnimationFrame(railRaf);
        window.removeEventListener('scroll', scheduleRail);
        window.removeEventListener('resize', scheduleRail);
        list.removeEventListener('click', onTimeClick);
      });
    }
  }

  /* ── 二、写实 3D 月相行波底纹（平时静止停机，仅滚动时缓慢波动并缓亮→保持→缓暗） ── */
  const plate = document.querySelector<HTMLElement>('.float-plate');
  const canvas = plate?.querySelector<HTMLCanvasElement>('[data-moon-canvas]');
  if (plate && canvas && !reduce.matches) {
    const ctx = canvas.getContext('2d');
    if (ctx) {
      if (!cachedAtlas) cachedAtlas = buildMoonAtlas();
      const atlas = cachedAtlas;
      if (atlas) {
        let cw = 0;
        let ch = 0;
        let scaleX = 1;
        let scaleY = 1;

        const fit = () => {
          const w = canvas.clientWidth;
          const h = canvas.clientHeight;
          if (!w || !h) return false;
          const dpr = Math.min(narrow.matches ? 1.5 : 2, window.devicePixelRatio || 1);
          const pw = Math.round(w * dpr);
          const ph = Math.round(h * dpr);
          if (pw !== canvas.width || ph !== canvas.height) {
            canvas.width = pw;
            canvas.height = ph;
            cw = w;
            ch = h;
            scaleX = w / DESIGN_W;
            scaleY = h / DESIGN_H;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          }
          return true;
        };

        const blitFrame = (frameIdx: number, mr: number, alpha: number) => {
          if (alpha <= 0.005) return;
          const col = frameIdx % ATLAS_COLS;
          const row = (frameIdx - col) / ATLAS_COLS;
          ctx.globalAlpha = alpha;
          ctx.drawImage(
            atlas,
            col * CELL_SIZE,
            row * CELL_SIZE,
            CELL_SIZE,
            CELL_SIZE,
            -mr,
            -mr,
            mr * 2,
            mr * 2,
          );
        };

        const render = (wavePhase: number) => {
          if (!fit() || !cw || !ch) return;
          ctx.clearRect(0, 0, cw, ch);
          const n = MOON_RING.length;
          for (let i = 0; i < n; i++) {
            const [cx, cy, r, tiltDeg] = MOON_RING[i];
            const norm = (((i / n + wavePhase / TAU) % 1) + 1) % 1;
            const exact = norm * ATLAS_FRAMES;
            const f0 = Math.floor(exact) % ATLAS_FRAMES;
            const f1 = (f0 + 1) % ATLAS_FRAMES;
            const frac = exact - Math.floor(exact);
            const mr = r * scaleX;

            ctx.save();
            ctx.translate(cx * scaleX, cy * scaleY);
            ctx.rotate((tiltDeg * Math.PI) / 180);
            if (frac < 0.015) {
              blitFrame(f0, mr, 1);
            } else if (frac > 0.985) {
              blitFrame(f1, mr, 1);
            } else {
              blitFrame(f0, mr, 1 - frac);
              // 27 枚月亮互不重叠且像素同为近黑纯墨，用 lighter 线性叠加 alpha，
              // 消除 source-over 在帧间中点约 21% 的亮度塌陷闪烁。
              ctx.globalCompositeOperation = 'lighter';
              blitFrame(f1, mr, frac);
              ctx.globalCompositeOperation = 'source-over';
            }
            ctx.restore();
          }
          if (!plate.hasAttribute('data-moon-ready')) {
            plate.setAttribute('data-moon-ready', '');
          }
        };

        let lastScrollY = window.scrollY;
        let targetScrollPhase = 0;
        let scrollPhase = 0;
        let idlePhase = 0;
        let bright = 0;
        let writtenBright = -1;
        let lastScrollAt = -9999;
        let raf = 0;
        let prevNow = performance.now();
        let active = true;

        const tick = (now: number) => {
          raf = 0;
          if (!active) return;
          const dt = Math.min(0.05, Math.max(0, (now - prevNow) / 1000));
          prevNow = now;

          if (!document.hidden) {
            if (IDLE_OMEGA > 0) idlePhase = (idlePhase + dt * IDLE_OMEGA) % TAU;
            scrollPhase += (targetScrollPhase - scrollPhase) * (1 - Math.exp(-dt / WAVE_TAU));

            const scrolling = now - lastScrollAt < SCROLL_HOLD_MS;
            const targetBright = scrolling ? 1 : 0;
            const tau = targetBright > bright ? BRIGHT_TAU_UP : BRIGHT_TAU_DOWN;
            bright += (targetBright - bright) * (1 - Math.exp(-dt / tau));
            if (bright < 0.001 && targetBright === 0) bright = 0;

            const mult = BRIGHT_BASE + bright * BRIGHT_GAIN;
            if (Math.abs(mult - writtenBright) >= 0.002) {
              writtenBright = mult;
              plate.style.setProperty('--moon-bright', mult.toFixed(3));
            }

            render(scrollPhase + idlePhase);

            const phaseSettled = Math.abs(targetScrollPhase - scrollPhase) < 0.0004;
            const brightSettled = !scrolling && bright === 0 && writtenBright <= BRIGHT_BASE + 0.002;
            if (IDLE_OMEGA === 0 && phaseSettled && brightSettled) {
              scrollPhase = targetScrollPhase;
              writtenBright = BRIGHT_BASE;
              plate.style.setProperty('--moon-bright', String(BRIGHT_BASE));
              render(scrollPhase);
              return; // 静止且暗度回落后停跑 rAF
            }
          }
          raf = window.requestAnimationFrame(tick);
        };

        const wake = () => {
          if (!active || raf) return;
          prevNow = performance.now();
          raf = window.requestAnimationFrame(tick);
        };

        const onScroll = () => {
          const y = window.scrollY;
          const dy = y - lastScrollY;
          lastScrollY = y;
          if (Math.abs(dy) < 0.5) return;
          targetScrollPhase += dy * SCROLL_PHASE_PER_PX;
          lastScrollAt = performance.now();
          wake();
        };

        let rzTimer = 0;
        const onResize = () => {
          window.clearTimeout(rzTimer);
          rzTimer = window.setTimeout(() => render(scrollPhase + idlePhase), 150);
        };

        writtenBright = BRIGHT_BASE;
        plate.style.setProperty('--moon-bright', String(BRIGHT_BASE));
        render(0);
        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', onResize, { passive: true });
        cleanups.push(() => {
          active = false;
          if (raf) window.cancelAnimationFrame(raf);
          window.clearTimeout(rzTimer);
          window.removeEventListener('scroll', onScroll);
          window.removeEventListener('resize', onResize);
          plate.style.removeProperty('--moon-bright');
          plate.removeAttribute('data-moon-ready');
        });
      }
    }
  }

  return () => {
    for (const fn of cleanups) fn();
  };
}
