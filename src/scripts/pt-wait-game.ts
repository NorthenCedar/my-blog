// 换页慢加载交互面板（方案 C）：满 1 秒浮出进度提示、取消返回与静止待命的经典像素小恐龙跑道。
// 仅按需懒加载（空闲时静默预热到浏览器内存，弱网下 0ms 秒开），不占首屏静态闭包预算。

export type SlowWaitCallbacks = {
  targetUrl: string;
  startedAt: number;
  onCancel: () => void;
  onRetry: () => void;
};

export type SlowWaitHandle = {
  setFailed: (reason?: string) => void;
  setLoading: (startedAt: number) => void;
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
const LOGIC_W = 380;
const LOGIC_H = 104;
const GROUND_Y = 86;
const PX = 2; // 每个像素点 2×2 逻辑像素
const DINO_X = 34;
const DINO_W = 12 * PX;
const DINO_H = 13 * PX;
const GRAVITY = 1520;
const JUMP_VY = -470;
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
  const panel = document.createElement('div');
  panel.className = 'pt-wait';
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-label', '页面加载等待与小游戏');

  const statusLine = document.createElement('p');
  statusLine.className = 'pt-wait-msg';
  statusLine.setAttribute('aria-live', 'polite');

  const stage = document.createElement('div');
  stage.className = 'pt-wait-stage';

  const canvas = document.createElement('canvas');
  canvas.className = 'pt-dino-canvas';
  canvas.width = LOGIC_W;
  canvas.height = LOGIC_H;
  canvas.setAttribute('aria-label', '经典小恐龙跳障小游戏：按空格或点击跳跃');

  const hint = document.createElement('span');
  hint.className = 'pt-dino-hint';
  hint.textContent = '按空格 / 点击画布，跳一下解闷';

  stage.append(canvas, hint);

  const actions = document.createElement('div');
  actions.className = 'pt-wait-actions';

  const cancelBtn = document.createElement('button');
  cancelBtn.type = 'button';
  cancelBtn.className = 'pt-wait-btn pt-wait-primary';
  cancelBtn.textContent = '取消并返回上一页';

  const retryBtn = document.createElement('button');
  retryBtn.type = 'button';
  retryBtn.className = 'pt-wait-btn pt-wait-primary';
  retryBtn.textContent = '重新加载';
  retryBtn.hidden = true;

  const nativeBtn = document.createElement('button');
  nativeBtn.type = 'button';
  nativeBtn.className = 'pt-wait-btn';
  nativeBtn.textContent = '浏览器直接打开';
  nativeBtn.hidden = true;

  actions.append(retryBtn, cancelBtn, nativeBtn);
  panel.append(statusLine, stage, actions);
  host.append(panel);

  // ---- 状态与游戏循环 ----
  let destroyed = false;
  let failed = false;
  let startedAt = cb.startedAt;
  let rafId = 0;
  let tickTimer = 0;

  type Obstacle = { x: number; sprite: readonly string[]; w: number; h: number };
  let mode: 'standby' | 'running' | 'over' = 'standby';
  let dinoY = GROUND_Y - DINO_H;
  let dinoVy = 0;
  let jumpBuffer = 0;
  let speed = 195;
  let score = 0;
  let hiScore = readHiScore();
  let runPhase = 0;
  let groundOffset = 0;
  let nextSpawn = 0.7;
  let lastFrame = 0;
  const obstacles: Obstacle[] = [
    { x: LOGIC_W - 76, sprite: CACTUS_SMALL, w: 6 * PX, h: CACTUS_SMALL.length * PX },
  ];
  const pebbles = [28, 92, 148, 215, 274, 340];
  const clouds = [
    { x: 110, y: 22, w: 22 },
    { x: 268, y: 30, w: 18 },
  ];

  const ctx = canvas.getContext('2d');
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  if (ctx) {
    canvas.width = Math.round(LOGIC_W * dpr);
    canvas.height = Math.round(LOGIC_H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function updateStatusText() {
    if (destroyed || failed) return;
    const elapsed = Math.max(1, (performance.now() - startedAt) / 1000);
    statusLine.textContent = `网络较慢，正在读取目标页面 · ${elapsed.toFixed(1)}s`;
    if (elapsed >= 4 && nativeBtn.hidden) nativeBtn.hidden = false;
  }

  function renderFrame() {
    if (!ctx) return;
    const { accent, letter } = readPalette();
    ctx.clearRect(0, 0, LOGIC_W, LOGIC_H);

    // 淡云朵
    ctx.save();
    ctx.globalAlpha = 0.28;
    ctx.fillStyle = letter;
    for (const c of clouds) {
      ctx.fillRect(Math.round(c.x), c.y, c.w, 2);
      ctx.fillRect(Math.round(c.x + 4), c.y - 2, c.w - 8, 2);
    }
    ctx.restore();

    // 地平线与细石子
    ctx.fillStyle = letter;
    ctx.globalAlpha = 0.55;
    ctx.fillRect(0, GROUND_Y, LOGIC_W, 1);
    for (const px of pebbles) {
      const x = ((px - groundOffset) % LOGIC_W + LOGIC_W) % LOGIC_W;
      ctx.fillRect(Math.round(x), GROUND_Y + 4 + (px % 3), px % 2 ? 4 : 2, 1);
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
    drawSprite(ctx, [...DINO_HEAD, ...legs], DINO_X, dinoY, letter);

    // 右上角等宽分数
    if (mode !== 'standby') {
      ctx.font = '11px "IBM Plex Mono", monospace';
      ctx.textAlign = 'right';
      const cur = String(Math.floor(score)).padStart(5, '0');
      const hi = hiScore > 0 ? `HI ${String(Math.floor(hiScore)).padStart(5, '0')}  ` : '';
      ctx.fillStyle = letter;
      ctx.globalAlpha = 0.85;
      ctx.fillText(`${hi}${cur}`, LOGIC_W - 6, 16);
      ctx.globalAlpha = 1;
    }
  }

  function resetAndJump() {
    mode = 'running';
    dinoY = GROUND_Y - DINO_H;
    dinoVy = JUMP_VY;
    jumpBuffer = 0;
    speed = 195;
    score = 0;
    runPhase = 0;
    obstacles.length = 0;
    nextSpawn = 0.65;
    hint.hidden = true;
    lastFrame = performance.now();
    if (!rafId) rafId = requestAnimationFrame(loop);
  }

  function triggerJump() {
    if (destroyed) return;
    if (mode === 'standby' || mode === 'over') {
      resetAndJump();
      return;
    }
    if (dinoY >= GROUND_Y - DINO_H - 1) {
      dinoVy = JUMP_VY;
      jumpBuffer = 0;
    } else {
      jumpBuffer = 0.09; // 落地前 90ms 预输入缓冲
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

    // 速度温和加速与计分
    speed = Math.min(360, speed + dt * 7);
    score += dt * 14;
    runPhase += dt * 11;
    groundOffset = (groundOffset + speed * dt) % LOGIC_W;
    for (const c of clouds) {
      c.x -= speed * 0.12 * dt;
      if (c.x + c.w < 0) c.x = LOGIC_W + 12;
    }

    // 跳跃物理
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

    // 生成与移动仙人掌
    nextSpawn -= dt;
    if (nextSpawn <= 0) {
      const sprite = Math.random() < 0.45 ? CACTUS_TALL : CACTUS_SMALL;
      const w = sprite[0].length * PX;
      const h = sprite.length * PX;
      obstacles.push({ x: LOGIC_W + 8, sprite, w, h });
      const minGap = Math.max(0.68, 220 / speed);
      nextSpawn = minGap + Math.random() * 0.65;
    }
    for (let i = obstacles.length - 1; i >= 0; i--) {
      const ob = obstacles[i];
      ob.x -= speed * dt;
      if (ob.x + ob.w < -4) {
        obstacles.splice(i, 1);
        continue;
      }
      // 略微内缩的友好碰撞盒
      const dx1 = DINO_X + 5;
      const dx2 = DINO_X + DINO_W - 4;
      const dy1 = dinoY + 4;
      const dy2 = dinoY + DINO_H - 2;
      const ox1 = ob.x + 2;
      const ox2 = ob.x + ob.w - 2;
      const oy1 = GROUND_Y - ob.h + 2;
      if (dx2 > ox1 && dx1 < ox2 && dy2 > oy1 && dy1 < GROUND_Y) {
        mode = 'over';
        if (score > hiScore) {
          hiScore = Math.floor(score);
          saveHiScore(hiScore);
        }
        hint.textContent = `撞到仙人掌 · 得分 ${Math.floor(score)}（空格 / 点击再跳一次）`;
        hint.hidden = false;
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
    if (destroyed) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      cb.onCancel();
      return;
    }
    if (event.code === 'Space' || event.key === ' ' || event.key === 'ArrowUp') {
      if ((event.target as Element | null)?.closest?.('button')) return;
      event.preventDefault();
      triggerJump();
    }
  };
  const onCancelClick = () => cb.onCancel();
  const onRetryClick = () => cb.onRetry();
  const onNativeClick = () => {
    try { location.assign(cb.targetUrl); } catch { /* 忽略导航限制 */ }
  };

  stage.addEventListener('pointerdown', onStagePointer);
  window.addEventListener('keydown', onKeyDown);
  cancelBtn.addEventListener('click', onCancelClick);
  retryBtn.addEventListener('click', onRetryClick);
  nativeBtn.addEventListener('click', onNativeClick);

  updateStatusText();
  renderFrame();
  tickTimer = window.setInterval(updateStatusText, 200);

  return {
    setFailed(reason?: string) {
      if (destroyed) return;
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
      if (destroyed) return;
      failed = false;
      startedAt = nextStartedAt;
      cancelBtn.textContent = '取消并返回上一页';
      cancelBtn.classList.add('pt-wait-primary');
      retryBtn.hidden = true;
      nativeBtn.hidden = true;
      updateStatusText();
      if (!tickTimer) tickTimer = window.setInterval(updateStatusText, 200);
    },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      window.clearInterval(tickTimer);
      if (rafId) cancelAnimationFrame(rafId);
      stage.removeEventListener('pointerdown', onStagePointer);
      window.removeEventListener('keydown', onKeyDown);
      cancelBtn.removeEventListener('click', onCancelClick);
      retryBtn.removeEventListener('click', onRetryClick);
      nativeBtn.removeEventListener('click', onNativeClick);
      panel.remove();
    },
  };
}
