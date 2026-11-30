// 换页慢加载底部沉浸式经典小恐龙跑道（方案 C）：
// 无方框、无背景卡片，直接融在换页墨幕下半部并横跨全屏宽度，柔和淡入淡出；
// 配色全取自站点亮/暗模式 token（--pt-letter / --pt-accent），亮暗双模自动适配。

export type SlowWaitCallbacks = {
  targetUrl: string;
  startedAt: number;
  onCancel: () => void;
  onRetry: () => void;
};

export type SlowWaitHandle = {
  setFailed: (reason?: string) => void;
  setLoading: (startedAt: number) => void;
  fadeOut: () => void;
  destroy: () => void;
};

// 经典像素小恐龙点阵（12×13）：头冠、眼睛挖空、尾巴与双腿交替奔跑帧
const DINO_HEAD = [
  '......######',
  '.....##.####',
  '.....#######',
  '.....####...',
  '.....######.',
  '#...#####...',
  '##.########.',
  '###########.',
  '.##########.',
  '..########..',
  '...######...',
];
const DINO_LEGS_IDLE = ['....##..##..', '....##..##..'];
const DINO_LEGS_A = ['....##......', '....###.##..'];
const DINO_LEGS_B = ['........##..', '....##..###.'];

// 两种经典像素仙人掌点阵
const CACTUS_SMALL = [
  '..##..',
  '#.##..',
  '#.##.#',
  '####.#',
  '..####',
  '..##..',
  '..##..',
  '..##..',
];
const CACTUS_TALL = [
  '...##...',
  '#..##...',
  '#..##..#',
  '##.##..#',
  '.####.##',
  '...####.',
  '...##...',
  '...##...',
  '...##...',
  '...##...',
];

const HI_KEY = 'pt-dino-hi';
const LOGIC_H = 196;
const GROUND_Y = 166;
const PX = 3; // 每个像素点 3×3 逻辑像素，全宽底部观感清晰利落
const DINO_W = 12 * PX;
const DINO_H = 13 * PX;
const GRAVITY = 1950;
const JUMP_VY = -610;
const DT_MAX = 0.05;

function readHiScore(): number {
  try { return Math.max(0, Number(sessionStorage.getItem(HI_KEY)) || 0); } catch { return 0; }
}

function saveHiScore(score: number) {
  try { sessionStorage.setItem(HI_KEY, String(Math.floor(score))); } catch { /* 隐私模式忽略 */ }
}

function readPalette() {
  const cs = getComputedStyle(document.documentElement);
  const accent = cs.getPropertyValue('--pt-accent').trim() || cs.getPropertyValue('--accent-bright').trim() || 'currentColor';
  const letter = cs.getPropertyValue('--pt-letter').trim() || cs.getPropertyValue('--paper').trim() || 'currentColor';
  return { accent, letter };
}

function drawSprite(
  ctx: CanvasRenderingContext2D,
  rows: readonly string[],
  x: number,
  y: number,
  color: string,
) {
  ctx.fillStyle = color;
  const rx = Math.round(x);
  const ry = Math.round(y);
  for (let r = 0; r < rows.length; r++) {
    const row = rows[r];
    for (let c = 0; c < row.length; c++) {
      if (row[c] === '#') ctx.fillRect(rx + c * PX, ry + r * PX, PX, PX);
    }
  }
}

export function mountSlowWait(host: HTMLElement, cb: SlowWaitCallbacks): SlowWaitHandle {
  const layer = document.createElement('div');
  layer.className = 'pt-wait';
  layer.setAttribute('role', 'region');
  layer.setAttribute('aria-label', '页面慢加载状态与底部小恐龙跑道');

  const meta = document.createElement('div');
  meta.className = 'pt-wait-bar';

  const statusLine = document.createElement('p');
  statusLine.className = 'pt-wait-msg';
  statusLine.setAttribute('aria-live', 'polite');

  const actions = document.createElement('div');
  actions.className = 'pt-wait-actions';

  const retryBtn = document.createElement('button');
  retryBtn.type = 'button';
  retryBtn.className = 'pt-wait-btn pt-wait-primary';
  retryBtn.textContent = '重新加载';
  retryBtn.hidden = true;

  const cancelBtn = document.createElement('button');
  cancelBtn.type = 'button';
  cancelBtn.className = 'pt-wait-btn pt-wait-primary';
  cancelBtn.textContent = '取消并返回上一页';

  const nativeBtn = document.createElement('button');
  nativeBtn.type = 'button';
  nativeBtn.className = 'pt-wait-btn';
  nativeBtn.textContent = '浏览器直接打开';
  nativeBtn.hidden = true;

  actions.append(retryBtn, cancelBtn, nativeBtn);
  meta.append(statusLine, actions);

  const stage = document.createElement('div');
  stage.className = 'pt-wait-stage';

  const canvas = document.createElement('canvas');
  canvas.className = 'pt-dino-canvas';
  canvas.setAttribute('aria-label', '经典小恐龙跳障小游戏：按空格或点击跳跃');

  const hint = document.createElement('span');
  hint.className = 'pt-dino-hint';
  hint.textContent = '按空格 / 点击底部跑道，跳一下解闷';

  stage.append(canvas, hint);
  layer.append(meta, stage);
  host.append(layer);

  // ---- 全宽响应式画布与游戏状态 ----
  let destroyed = false;
  let fading = false;
  let failed = false;
  let startedAt = cb.startedAt;
  let rafId = 0;
  let tickTimer = 0;
  let fadeTimer = 0;

  let logicW = Math.max(320, Math.min(1600, Math.round(window.innerWidth || 960)));
  let dinoX = Math.max(36, Math.round(logicW * 0.1));

  type Obstacle = { x: number; sprite: readonly string[]; w: number; h: number };
  let mode: 'standby' | 'running' | 'over' = 'standby';
  let dinoY = GROUND_Y - DINO_H;
  let dinoVy = 0;
  let jumpBuffer = 0;
  let speed = 260;
  let score = 0;
  let hiScore = readHiScore();
  let runPhase = 0;
  let groundOffset = 0;
  let nextSpawn = 0.7;
  let lastFrame = 0;

  const obstacles: Obstacle[] = [];
  const pebbles: number[] = [];
  const clouds: { x: number; y: number; w: number }[] = [];
  const ctx = canvas.getContext('2d');

  function seedScene() {
    pebbles.length = 0;
    for (let x = 24; x < logicW; x += 68) pebbles.push(x + (x % 29));
    clouds.length = 0;
    const cloudCount = Math.max(2, Math.floor(logicW / 280));
    for (let i = 0; i < cloudCount; i++) {
      clouds.push({
        x: Math.round((logicW / cloudCount) * (i + 0.45)),
        y: 22 + (i % 3) * 14,
        w: 26 + (i % 2) * 10,
      });
    }
    if (mode === 'standby') {
      obstacles.length = 0;
      const firstX = Math.min(logicW - 56, dinoX + Math.round(Math.max(210, Math.min(310, logicW * 0.24))));
      obstacles.push({
        x: firstX,
        sprite: CACTUS_SMALL,
        w: 6 * PX,
        h: CACTUS_SMALL.length * PX,
      });
      let cursorX = firstX + Math.round(Math.max(280, Math.min(380, logicW * 0.27)));
      let tall = true;
      while (cursorX < logicW - 48) {
        const sprite = tall ? CACTUS_TALL : CACTUS_SMALL;
        obstacles.push({
          x: cursorX,
          sprite,
          w: sprite[0].length * PX,
          h: sprite.length * PX,
        });
        cursorX += Math.round(Math.max(300, Math.min(410, logicW * 0.29)));
        tall = !tall;
      }
    }
  }

  function resizeCanvas() {
    logicW = Math.max(320, Math.round(stage.clientWidth || window.innerWidth || 960));
    dinoX = Math.max(32, Math.min(140, Math.round(logicW * 0.09)));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(logicW * dpr);
    canvas.height = Math.round(LOGIC_H * dpr);
    if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    seedScene();
    renderFrame();
  }

  function updateStatusText() {
    if (destroyed || failed) return;
    const elapsed = Math.max(1, (performance.now() - startedAt) / 1000);
    statusLine.textContent = `网络较慢，正在读取目标页面 · ${elapsed.toFixed(1)}s`;
  }

  function renderFrame() {
    if (!ctx) return;
    const { accent, letter } = readPalette();
    ctx.clearRect(0, 0, logicW, LOGIC_H);

    // 淡云朵
    ctx.save();
    ctx.globalAlpha = 0.22;
    ctx.fillStyle = letter;
    for (const c of clouds) {
      ctx.fillRect(Math.round(c.x), c.y, c.w, 2);
      ctx.fillRect(Math.round(c.x + 5), c.y - 3, c.w - 10, 3);
    }
    ctx.restore();

    // 贯通全屏宽度的细地平线与滚动砂石
    ctx.fillStyle = letter;
    ctx.globalAlpha = 0.42;
    ctx.fillRect(0, GROUND_Y, logicW, 1);
    for (const px of pebbles) {
      const x = ((px - groundOffset) % logicW + logicW) % logicW;
      ctx.fillRect(Math.round(x), GROUND_Y + 6 + (px % 5), px % 2 ? 6 : 3, 2);
    }
    ctx.globalAlpha = 1;

    // 仙人掌
    for (const ob of obstacles) {
      drawSprite(ctx, ob.sprite, ob.x, GROUND_Y - ob.h, accent);
    }

    // 小恐龙
    const onGround = dinoY >= GROUND_Y - DINO_H - 0.5;
    const legs = mode === 'running' && onGround
      ? (Math.floor(runPhase) % 2 === 0 ? DINO_LEGS_A : DINO_LEGS_B)
      : DINO_LEGS_IDLE;
    drawSprite(ctx, [...DINO_HEAD, ...legs], dinoX, dinoY, letter);

    // 右上角等宽分数
    if (mode !== 'standby') {
      ctx.font = '12px "IBM Plex Mono", monospace';
      ctx.textAlign = 'right';
      const cur = String(Math.floor(score)).padStart(5, '0');
      const hi = hiScore > 0 ? `HI ${String(Math.floor(hiScore)).padStart(5, '0')}  ` : '';
      ctx.fillStyle = letter;
      ctx.globalAlpha = 0.8;
      ctx.fillText(`${hi}${cur}`, logicW - 20, 22);
      ctx.globalAlpha = 1;
    }
  }

  function resetAndJump() {
    mode = 'running';
    dinoY = GROUND_Y - DINO_H;
    dinoVy = JUMP_VY;
    jumpBuffer = 0;
    speed = Math.max(260, Math.min(340, logicW * 0.28));
    score = 0;
    runPhase = 0;
    obstacles.length = 0;
    // 起跑瞬间在恐龙前方铺好前几棵仙人掌，宽屏下也不用干等几秒才遇到第一棵树
    let spawnX = dinoX + Math.round(speed * 0.96);
    while (spawnX < logicW + 40) {
      const sprite = obstacles.length === 0 ? CACTUS_SMALL : (Math.random() < 0.45 ? CACTUS_TALL : CACTUS_SMALL);
      obstacles.push({
        x: spawnX,
        sprite,
        w: sprite[0].length * PX,
        h: sprite.length * PX,
      });
      spawnX += Math.round(Math.max(260, speed * (0.88 + Math.random() * 0.48)));
    }
    nextSpawn = Math.max(0.25, (spawnX - logicW) / speed);
    hint.classList.add('is-hidden');
    hint.setAttribute('aria-hidden', 'true');
    lastFrame = performance.now();
    if (!rafId) rafId = requestAnimationFrame(loop);
  }

  function triggerJump() {
    if (destroyed || fading) return;
    if (mode === 'standby' || mode === 'over') {
      resetAndJump();
      return;
    }
    if (dinoY >= GROUND_Y - DINO_H - 1) {
      dinoVy = JUMP_VY;
      jumpBuffer = 0;
    } else {
      jumpBuffer = 0.1;
    }
  }

  function loop(now: number) {
    rafId = 0;
    if (destroyed || mode !== 'running') {
      renderFrame();
      return;
    }
    const dt = Math.min(DT_MAX, Math.max(0.001, (now - lastFrame) / 1000));
    lastFrame = now;

    speed = Math.min(520, speed + dt * 9);
    score += dt * 15;
    runPhase += dt * 11;
    groundOffset = (groundOffset + speed * dt) % logicW;
    for (const c of clouds) {
      c.x -= speed * 0.1 * dt;
      if (c.x + c.w < 0) c.x = logicW + 18;
    }

    dinoVy += GRAVITY * dt;
    dinoY += dinoVy * dt;
    if (dinoY >= GROUND_Y - DINO_H) {
      dinoY = GROUND_Y - DINO_H;
      dinoVy = 0;
      if (jumpBuffer > 0) {
        dinoVy = JUMP_VY;
        jumpBuffer = 0;
      }
    } else if (jumpBuffer > 0) {
      jumpBuffer = Math.max(0, jumpBuffer - dt);
    }

    nextSpawn -= dt;
    if (nextSpawn <= 0) {
      const sprite = Math.random() < 0.45 ? CACTUS_TALL : CACTUS_SMALL;
      const w = sprite[0].length * PX;
      const h = sprite.length * PX;
      obstacles.push({ x: logicW + 12, sprite, w, h });
      const minGap = Math.max(0.68, 280 / speed);
      nextSpawn = minGap + Math.random() * 0.72;
    }
    for (let i = obstacles.length - 1; i >= 0; i--) {
      const ob = obstacles[i];
      ob.x -= speed * dt;
      if (ob.x + ob.w < -8) {
        obstacles.splice(i, 1);
        continue;
      }
      const dx1 = dinoX + 7;
      const dx2 = dinoX + DINO_W - 6;
      const dy1 = dinoY + 5;
      const dy2 = dinoY + DINO_H - 3;
      const ox1 = ob.x + 3;
      const ox2 = ob.x + ob.w - 3;
      const oy1 = GROUND_Y - ob.h + 3;
      if (dx2 > ox1 && dx1 < ox2 && dy2 > oy1 && dy1 < GROUND_Y) {
        mode = 'over';
        if (score > hiScore) {
          hiScore = Math.floor(score);
          saveHiScore(hiScore);
        }
        hint.textContent = `撞到仙人掌 · 得分 ${Math.floor(score)}（空格 / 点击再跳一次）`;
        hint.classList.remove('is-hidden');
        hint.removeAttribute('aria-hidden');
        break;
      }
    }

    renderFrame();
    if (mode === 'running') rafId = requestAnimationFrame(loop);
  }

  const onStagePointer = (event: Event) => {
    event.preventDefault();
    triggerJump();
  };
  const onKeyDown = (event: KeyboardEvent) => {
    if (destroyed || fading) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      cb.onCancel();
      return;
    }
    if (event.code === 'Space' || event.key === ' ' || event.key === 'ArrowUp') {
      const target = event.target as Element | null;
      // 只放行聚焦在慢加载面板自身按钮上的按键，绝不把空格漏给背后页面的菜单按钮或滚动条
      if (target && layer.contains(target) && target.closest('button')) return;
      event.preventDefault();
      event.stopPropagation();
      triggerJump();
    }
  };
  const onCancelClick = () => cb.onCancel();
  const onRetryClick = () => cb.onRetry();
  const onNativeClick = () => {
    try { location.assign(cb.targetUrl); } catch { /* 忽略导航限制 */ }
  };

  // 清掉背后页面（如导航 Menu 按钮）残留的焦点，防止敲空格误触背后按钮
  const active = document.activeElement as HTMLElement | null;
  if (active && typeof active.blur === 'function' && !layer.contains(active)) {
    active.blur();
  }

  stage.addEventListener('pointerdown', onStagePointer);
  window.addEventListener('keydown', onKeyDown, true);
  window.addEventListener('resize', resizeCanvas, { passive: true });
  cancelBtn.addEventListener('click', onCancelClick);
  retryBtn.addEventListener('click', onRetryClick);
  nativeBtn.addEventListener('click', onNativeClick);

  resizeCanvas();
  updateStatusText();
  tickTimer = window.setInterval(updateStatusText, 200);
  // 下一帧挂上 .is-visible 触发柔和淡入（无突兀跳出）
  requestAnimationFrame(() => {
    if (!destroyed && !fading) layer.classList.add('is-visible');
  });

  function cleanupNow() {
    if (destroyed) return;
    destroyed = true;
    window.clearTimeout(fadeTimer);
    window.clearInterval(tickTimer);
    if (rafId) cancelAnimationFrame(rafId);
    stage.removeEventListener('pointerdown', onStagePointer);
    window.removeEventListener('keydown', onKeyDown, true);
    window.removeEventListener('resize', resizeCanvas);
    cancelBtn.removeEventListener('click', onCancelClick);
    retryBtn.removeEventListener('click', onRetryClick);
    nativeBtn.removeEventListener('click', onNativeClick);
    layer.remove();
  }

  return {
    setFailed(reason?: string) {
      if (destroyed || fading) return;
      failed = true;
      window.clearInterval(tickTimer);
      tickTimer = 0;
      statusLine.textContent = reason || '连接超时或网络不太稳，页面还没拉下来';
      cancelBtn.textContent = '留在当前页';
      cancelBtn.classList.remove('pt-wait-primary');
      retryBtn.hidden = false;
      nativeBtn.hidden = false;
    },
    setLoading(nextStartedAt: number) {
      if (destroyed || fading) return;
      failed = false;
      startedAt = nextStartedAt;
      cancelBtn.textContent = '取消并返回上一页';
      cancelBtn.classList.add('pt-wait-primary');
      retryBtn.hidden = true;
      nativeBtn.hidden = true;
      updateStatusText();
      if (!tickTimer) tickTimer = window.setInterval(updateStatusText, 200);
    },
    fadeOut() {
      if (destroyed || fading) return;
      fading = true;
      window.clearInterval(tickTimer);
      tickTimer = 0;
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      layer.classList.remove('is-visible');
      layer.classList.add('is-leaving');
      fadeTimer = window.setTimeout(cleanupNow, 260);
    },
    destroy: cleanupNow,
  };
}
