const icons = {
  previous:'<path d="m15 4-8 8 8 8"/>', next:'<path d="m9 4 8 8-8 8"/>',
  close:'<path d="m5 5 14 14M19 5 5 19"/>',
  zoom:'<circle cx="10" cy="10" r="6"/><path d="m15 15 6 6M7 10h6M10 7v6"/>',
  fullscreen:'<path d="M4 9V4h5m6 0h5v5m0 6v5h-5M9 20H4v-5"/>'
};
const svg = key => `<svg viewBox="0 0 24 24" aria-hidden="true">${icons[key]}</svg>`;

export function initGallery() {
  document.querySelectorAll('[data-gallery]').forEach(grid => {
    if (grid.dataset.galleryReady) return;
    grid.dataset.galleryReady = 'true';
    const cards = Array.from(grid.querySelectorAll('.archive-card'));
    const buttons = Array.from(grid.querySelectorAll('[data-gallery-index]'));
    if (!cards.length) return;
    let queued = 0;
    const layout = () => {
      queued = 0;
      const style = getComputedStyle(grid);
      const left = parseFloat(style.paddingLeft) || 0;
      const right = parseFloat(style.paddingRight) || 0;
      const gap = parseFloat(style.getPropertyValue('--gallery-gutter')) || 15;
      const width = (grid.clientWidth - left - right - gap) / 2;
      if (width <= 0) return;
      const heights = [0,0];
      grid.classList.add('is-masonry');
      cards.forEach(card => {
        card.style.width = `${width}px`;
        const column = heights[0] <= heights[1] ? 0 : 1;
        card.style.transform = `translate(${left + column * (width + gap)}px, ${heights[column]}px)`;
        heights[column] += card.getBoundingClientRect().height + gap;
      });
      grid.style.height = `${Math.max(...heights) - gap}px`;
    };
    const schedule = () => { if (!queued) queued = requestAnimationFrame(layout); };
    grid.querySelectorAll('img').forEach(img => {
      if (!img.complete) img.addEventListener('load', schedule, { once:true });
      img.addEventListener('error', schedule, { once:true });
    });
    if ('ResizeObserver' in window) new ResizeObserver(schedule).observe(grid);
    else window.addEventListener('resize', schedule);
    document.fonts?.ready.then(schedule);
    schedule();

    let dialog;
    let active = 0;
    let trigger;
    let ownsFullscreen = false;
    const createDialog = () => {
      dialog = document.createElement('dialog');
      dialog.className = 'source-gallery-dialog';
      dialog.setAttribute('aria-label','작품 갤러리');
      dialog.innerHTML = `<div class="source-gallery-toolbar"><span class="source-gallery-counter" aria-live="polite"></span><button class="source-gallery-tool" data-gallery-tool="zoom" type="button" aria-label="확대" aria-pressed="false">${svg('zoom')}</button><button class="source-gallery-tool" data-gallery-tool="fullscreen" type="button" aria-label="전체 화면">${svg('fullscreen')}</button><button class="source-gallery-tool" data-gallery-tool="close" type="button" aria-label="닫기">${svg('close')}</button></div><div class="source-gallery-stage"><img class="source-gallery-image" alt=""></div><button class="source-gallery-arrow source-gallery-previous" data-gallery-tool="previous" type="button" aria-label="이전 작품">${svg('previous')}</button><button class="source-gallery-arrow source-gallery-next" data-gallery-tool="next" type="button" aria-label="다음 작품">${svg('next')}</button><div class="source-gallery-caption"><h2></h2><p></p></div>`;
      document.body.append(dialog);
      let swiped = false;
      dialog.addEventListener('click', event => {
        if (swiped) { swiped = false; return; }
        const tool = event.target.closest('[data-gallery-tool]')?.dataset.galleryTool;
        if (tool === 'close') dialog.close();
        else if (tool === 'previous') show(active - 1);
        else if (tool === 'next') show(active + 1);
        else if (tool === 'zoom' || event.target.classList.contains('source-gallery-image')) zoom();
        else if (tool === 'fullscreen') toggleFullscreen();
        else if (event.target.classList.contains('source-gallery-stage')) dialog.close();
      });
      dialog.addEventListener('keydown', event => {
        if (event.key === 'ArrowLeft') { event.preventDefault(); show(active - 1); }
        if (event.key === 'ArrowRight') { event.preventDefault(); show(active + 1); }
      });
      let start;
      dialog.addEventListener('pointerdown', event => { swiped = false; start = {x:event.clientX, y:event.clientY}; });
      dialog.addEventListener('pointerup', event => {
        if (!start || dialog.classList.contains('is-zoomed') || event.target.closest('button')) return;
        const dx = event.clientX - start.x;
        const dy = event.clientY - start.y;
        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) {
          swiped = true;
          show(active + (dx < 0 ? 1 : -1));
        }
        start = null;
      });
      dialog.addEventListener('close', () => {
        if (ownsFullscreen && document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
        ownsFullscreen = false;
        document.documentElement.style.overflow = previousOverflow;
        trigger?.focus();
      });
    };
    const zoom = () => {
      const state = dialog.classList.toggle('is-zoomed');
      const button = dialog.querySelector('[data-gallery-tool="zoom"]');
      button.setAttribute('aria-pressed', String(state));
      button.setAttribute('aria-label', state ? '축소' : '확대');
    };
    const toggleFullscreen = async () => {
      try {
        if (document.fullscreenElement) {
          await document.exitFullscreen();
          ownsFullscreen = false;
        } else if (document.documentElement.requestFullscreen) {
          await document.documentElement.requestFullscreen();
          ownsFullscreen = true;
        }
      } catch { /* Fullscreen can be unavailable in embedded previews. */ }
    };
    const show = index => {
      active = (index + buttons.length) % buttons.length;
      const data = buttons[active].dataset;
      dialog.classList.remove('is-zoomed');
      dialog.querySelector('[data-gallery-tool="zoom"]').setAttribute('aria-pressed','false');
      dialog.querySelector('[data-gallery-tool="zoom"]').setAttribute('aria-label','확대');
      const image = dialog.querySelector('.source-gallery-image');
      image.src = data.gallerySrc;
      image.alt = data.galleryTitle || '';
      dialog.querySelector('.source-gallery-counter').textContent = `${active + 1} / ${buttons.length}`;
      dialog.querySelector('.source-gallery-caption h2').textContent = data.galleryTitle || '';
      dialog.querySelector('.source-gallery-caption p').textContent = data.galleryBody || '';
    };
    let previousOverflow = '';
    buttons.forEach((button,index) => button.addEventListener('click', () => {
      if (!dialog) createDialog();
      trigger = button;
      show(index);
      previousOverflow = document.documentElement.style.overflow;
      document.documentElement.style.overflow = 'hidden';
      dialog.showModal();
    }));
  });
}
