type Side = 'front' | 'back';

interface CardEntry {
  front: HTMLImageElement;
  back?: HTMLImageElement;
  caption: string;
  getSide: () => Side;
  setSide?: (side: Side) => void;
}

/** 从 srcset 取最高分辨率档位，保证放大灯箱里能看清丝印与沉金细线。 */
function bestImageUrl(img: HTMLImageElement): string {
  const srcset = img.getAttribute('srcset');
  if (srcset) {
    let bestUrl = '';
    let bestWidth = -1;
    for (const part of srcset.split(',')) {
      const tokens = part.trim().split(/\s+/);
      if (tokens.length < 1 || !tokens[0]) continue;
      const widthMatch = tokens[1]?.match(/^(\d+)w$/);
      const width = widthMatch ? Number(widthMatch[1]) : 0;
      if (width > bestWidth) {
        bestWidth = width;
        bestUrl = tokens[0];
      }
    }
    if (bestUrl) return bestUrl;
  }
  return img.currentSrc || img.src;
}

/**
 * 为文章正文中的 `.pcb-card`（双面 PCB 卡片）和 `.pcb-photo`（实物实拍图）
 * 挂载正反面切换与磨砂全屏放大灯箱。无 JS 时正文仍正常展示原始图片与图注。
 */
export function initPcbCards(proseEl: HTMLElement): () => void {
  const cards = [...proseEl.querySelectorAll<HTMLElement>('figure.pcb-card')];
  const photos = [...proseEl.querySelectorAll<HTMLElement>('figure.pcb-photo')];
  if (!cards.length && !photos.length) return () => {};

  const doc = proseEl.ownerDocument;
  const ac = new AbortController();
  const { signal } = ac;

  // 共用原生 <dialog> 磨砂放大灯箱，退出页面时一并移除
  const dialog = doc.createElement('dialog');
  dialog.className = 'pcb-lightbox';
  dialog.setAttribute('aria-label', 'PCB 高清预览');

  const panel = doc.createElement('div');
  panel.className = 'pcb-lb-panel';

  const topbar = doc.createElement('div');
  topbar.className = 'pcb-lb-bar';

  const titleEl = doc.createElement('p');
  titleEl.className = 'pcb-lb-title';

  const controls = doc.createElement('div');
  controls.className = 'pcb-lb-actions';

  const lbToggle = doc.createElement('div');
  lbToggle.className = 'pcb-seg';
  lbToggle.setAttribute('role', 'group');
  lbToggle.setAttribute('aria-label', '切换正反面');

  const lbFrontBtn = doc.createElement('button');
  lbFrontBtn.type = 'button';
  lbFrontBtn.className = 'pcb-seg-btn';
  lbFrontBtn.textContent = '正面';

  const lbBackBtn = doc.createElement('button');
  lbBackBtn.type = 'button';
  lbBackBtn.className = 'pcb-seg-btn';
  lbBackBtn.textContent = '背面';
  lbToggle.append(lbFrontBtn, lbBackBtn);

  const closeBtn = doc.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'pcb-lb-close';
  closeBtn.setAttribute('aria-label', '关闭放大预览');
  closeBtn.textContent = '×';

  controls.append(lbToggle, closeBtn);
  topbar.append(titleEl, controls);

  const stageWrap = doc.createElement('div');
  stageWrap.className = 'pcb-lb-stage';

  const lbImg = doc.createElement('img');
  lbImg.className = 'pcb-lb-img';
  lbImg.decoding = 'async';
  stageWrap.append(lbImg);

  const hintEl = doc.createElement('p');
  hintEl.className = 'pcb-lb-hint';

  panel.append(topbar, stageWrap, hintEl);
  dialog.append(panel);
  doc.body.append(dialog);

  let activeEntry: CardEntry | null = null;
  let activeSide: Side = 'front';
  let opener: HTMLElement | null = null;

  const renderLightbox = () => {
    if (!activeEntry) return;
    const hasBack = Boolean(activeEntry.back);
    lbToggle.hidden = !hasBack;
    const img = activeSide === 'back' && activeEntry.back ? activeEntry.back : activeEntry.front;
    lbImg.src = bestImageUrl(img);
    lbImg.alt = img.alt || activeEntry.caption;
    const sideLabel = hasBack ? (activeSide === 'front' ? ' · 正面' : ' · 背面') : '';
    titleEl.textContent = `${activeEntry.caption}${sideLabel}`;
    hintEl.textContent = hasBack
      ? '点击图片或按左右方向键可切换正反面，按 Esc 或点击空白处关闭'
      : '按 Esc 或点击空白处关闭';
    lbFrontBtn.setAttribute('aria-pressed', String(activeSide === 'front'));
    lbBackBtn.setAttribute('aria-pressed', String(activeSide === 'back'));
    lbImg.dataset.flippable = hasBack ? 'true' : 'false';
  };

  const setLightboxSide = (side: Side) => {
    if (!activeEntry?.back || activeSide === side) return;
    activeSide = side;
    activeEntry.setSide?.(side);
    renderLightbox();
  };

  const openLightbox = (entry: CardEntry, trigger: HTMLElement) => {
    activeEntry = entry;
    activeSide = entry.getSide();
    opener = trigger;
    renderLightbox();
    if (!dialog.open) dialog.showModal();
  };

  lbFrontBtn.addEventListener('click', () => setLightboxSide('front'), { signal });
  lbBackBtn.addEventListener('click', () => setLightboxSide('back'), { signal });
  closeBtn.addEventListener('click', () => dialog.close(), { signal });

  lbImg.addEventListener('click', () => {
    if (!activeEntry?.back) return;
    setLightboxSide(activeSide === 'front' ? 'back' : 'front');
  }, { signal });

  dialog.addEventListener('click', (event) => {
    if (event.target === dialog || event.target === stageWrap) dialog.close();
  }, { signal });

  dialog.addEventListener('keydown', (event) => {
    if (!activeEntry?.back) return;
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      setLightboxSide('front');
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      setLightboxSide('back');
    } else if (event.key === ' ' && event.target === dialog) {
      event.preventDefault();
      setLightboxSide(activeSide === 'front' ? 'back' : 'front');
    }
  }, { signal });

  dialog.addEventListener('close', () => {
    opener?.focus();
    opener = null;
  }, { signal });

  // 1. 增强双面 PCB 卡片：正反面切换 + 点击放大
  for (const figure of cards) {
    if (figure.dataset.pcbReady === '1') continue;
    const imgs = [...figure.querySelectorAll<HTMLImageElement>('img')];
    if (imgs.length < 2) continue;
    figure.dataset.pcbReady = '1';

    const [frontImg, backImg] = imgs;
    const figcaption = figure.querySelector<HTMLElement>('figcaption');
    const caption = figcaption?.textContent?.trim() || frontImg.alt || 'PCB 作品';

    const stage = doc.createElement('button');
    stage.type = 'button';
    stage.className = 'pcb-stage';
    stage.setAttribute('aria-label', `点击放大查看 ${caption}`);

    frontImg.classList.add('pcb-face', 'pcb-face-front');
    backImg.classList.add('pcb-face', 'pcb-face-back');

    // 清理 Markdown 解析包裹图片的空 <p> 节点
    const wrappers = new Set<HTMLElement>();
    for (const img of [frontImg, backImg]) {
      const parent = img.parentElement;
      if (parent && parent !== figure && parent.tagName === 'P') wrappers.add(parent);
    }
    stage.append(frontImg, backImg);

    const badge = doc.createElement('span');
    badge.className = 'pcb-badge';
    badge.setAttribute('aria-hidden', 'true');
    badge.textContent = '正面 · 点击放大';
    stage.append(badge);

    for (const p of wrappers) {
      if (!p.textContent?.trim() && !p.querySelector('img')) p.remove();
    }

    const bar = doc.createElement('div');
    bar.className = 'pcb-bar';

    const seg = doc.createElement('div');
    seg.className = 'pcb-seg';
    seg.setAttribute('role', 'group');
    seg.setAttribute('aria-label', `${caption} 正反面切换`);

    const btnFront = doc.createElement('button');
    btnFront.type = 'button';
    btnFront.className = 'pcb-seg-btn';
    btnFront.textContent = '正面';

    const btnBack = doc.createElement('button');
    btnBack.type = 'button';
    btnBack.className = 'pcb-seg-btn';
    btnBack.textContent = '背面';

    seg.append(btnFront, btnBack);

    const zoomBtn = doc.createElement('button');
    zoomBtn.type = 'button';
    zoomBtn.className = 'pcb-zoom-btn';
    zoomBtn.textContent = '放大查看';

    bar.append(seg, zoomBtn);

    if (figcaption) {
      figure.insertBefore(stage, figcaption);
      figure.insertBefore(bar, figcaption);
    } else {
      figure.append(stage, bar);
    }

    let side: Side = 'front';
    const applySide = (next: Side) => {
      side = next;
      figure.dataset.side = side;
      btnFront.setAttribute('aria-pressed', String(side === 'front'));
      btnBack.setAttribute('aria-pressed', String(side === 'back'));
      badge.textContent = side === 'front' ? '正面 · 点击放大' : '背面 · 点击放大';
    };
    applySide('front');

    const entry: CardEntry = {
      front: frontImg,
      back: backImg,
      caption,
      getSide: () => side,
      setSide: applySide,
    };

    btnFront.addEventListener('click', () => applySide('front'), { signal });
    btnBack.addEventListener('click', () => applySide('back'), { signal });
    stage.addEventListener('click', () => openLightbox(entry, stage), { signal });
    zoomBtn.addEventListener('click', () => openLightbox(entry, zoomBtn), { signal });
  }

  // 2. 增强实物实拍图：点击放大
  for (const figure of photos) {
    if (figure.dataset.pcbReady === '1') continue;
    const img = figure.querySelector<HTMLImageElement>('img');
    if (!img) continue;
    figure.dataset.pcbReady = '1';

    const figcaption = figure.querySelector<HTMLElement>('figcaption');
    const caption = figcaption?.textContent?.trim() || img.alt || '实物实拍';

    const trigger = doc.createElement('button');
    trigger.type = 'button';
    trigger.className = 'pcb-photo-trigger';
    trigger.setAttribute('aria-label', `点击放大查看 ${caption}`);

    const parent = img.parentElement;
    trigger.append(img);
    if (parent && parent !== figure && parent.tagName === 'P' && !parent.textContent?.trim()) {
      parent.remove();
    }

    const hint = doc.createElement('span');
    hint.className = 'pcb-badge';
    hint.setAttribute('aria-hidden', 'true');
    hint.textContent = '点击放大';
    trigger.append(hint);

    if (figcaption) figure.insertBefore(trigger, figcaption);
    else figure.append(trigger);

    const entry: CardEntry = {
      front: img,
      caption,
      getSide: () => 'front',
    };
    trigger.addEventListener('click', () => openLightbox(entry, trigger), { signal });
  }

  return () => {
    ac.abort();
    if (dialog.open) dialog.close();
    dialog.remove();
  };
}
