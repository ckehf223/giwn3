export function initStore() {
  const root = document.querySelector('[data-store-carousel]');
  if (!root || root.dataset.initialized === 'true') return;
  root.dataset.initialized = 'true';

  // Imweb rounds each fitted image's height up to the next CSS pixel.
  const imageObserver = new ResizeObserver((entries) => {
    entries.forEach(({ target, contentRect }) => {
      target.style.height = `${Math.ceil(contentRect.width)}px`;
    });
  });
  document.querySelectorAll('.store-page .store-collection-image').forEach((image) => imageObserver.observe(image));

  const track = root.querySelector('.store-carousel-track');
  const viewport = root.querySelector('.store-carousel-viewport');
  const originalCards = [...track.children];
  const total = originalCards.length;
  if (!total) return;

  const cardWidth = Number(root.dataset.cardWidth) || 342;
  const cardRatio = Number(root.dataset.cardRatio) || 1.34;
  const desktopGap = Number(root.dataset.gap) || 30;
  const autoplaySpeed = Number(root.dataset.autoplaySpeed) || 3000;
  const transitionTime = 640;
  let cards = [];
  let setCount = 0;
  let middleStart = 0;
  let currentIndex = 0;
  let currentWidth = cardWidth;
  let currentGap = desktopGap;
  let centerMargin = cardWidth * .075;
  let moving = false;
  let transitionTimer;
  let autoplayTimer;
  let layoutFrame;
  let mouseDown = false;
  let startX = 0;
  let startY = 0;
  let endX = 0;
  let endY = 0;
  let didDrag = false;

  function update(instant = false) {
    if (instant) {
      track.dataset.transition = 'off';
      cards.forEach((card) => { card.dataset.transition = 'off'; });
    }
    cards.forEach((card, index) => {
      if (index === currentIndex) card.dataset.center = 'on';
      else card.removeAttribute('data-center');
    });
    const offset = -currentIndex * (currentWidth + currentGap) - centerMargin + viewport.offsetWidth / 2 - currentWidth / 2;
    track.style.transform = `translateX(${offset}px)`;
    if (instant) requestAnimationFrame(() => requestAnimationFrame(() => {
      delete track.dataset.transition;
      cards.forEach((card) => { delete card.dataset.transition; });
    }));
  }

  function measure() {
    const rootWidth = root.offsetWidth;
    if (!rootWidth) return;
    currentWidth = rootWidth <= 960 ? Math.min(rootWidth * .7, 400) : cardWidth;
    currentGap = rootWidth <= 960 ? rootWidth * .04 : desktopGap;
    centerMargin = currentWidth * .075;
    root.style.setProperty('--card-w', `${currentWidth}px`);
    root.style.setProperty('--card-ratio', cardRatio);
    root.style.setProperty('--card-gap', `${currentGap}px`);
    root.style.setProperty('--center-margin', `${centerMargin}px`);

    const setWidth = total * currentWidth + (total - 1) * currentGap;
    let needed = Math.ceil(rootWidth / setWidth) + 2;
    if (needed % 2 === 0) needed++;
    needed = Math.max(3, needed);
    if (needed !== setCount) {
      const originalIndex = setCount ? ((currentIndex - middleStart) % total + total) % total : 0;
      setCount = needed;
      middleStart = Math.floor(setCount / 2) * total;
      track.replaceChildren();
      for (let set = 0; set < setCount; set++) {
        originalCards.forEach((original) => track.append(original.cloneNode(true)));
      }
      cards = [...track.querySelectorAll('.store-carousel-card')];
      currentIndex = middleStart + originalIndex;
    }
    update(true);
  }

  function navigate(direction) {
    if (moving) return;
    moving = true;
    currentIndex += direction;
    update();
    clearTimeout(transitionTimer);
    transitionTimer = setTimeout(() => {
      if (currentIndex >= middleStart + total) {
        currentIndex -= total;
        update(true);
      } else if (currentIndex < middleStart) {
        currentIndex += total;
        update(true);
      }
      moving = false;
    }, transitionTime);
  }

  function autoplay() {
    clearTimeout(autoplayTimer);
    if (root.dataset.autoplay !== 'true') return;
    autoplayTimer = setTimeout(() => {
      navigate(1);
      autoplay();
    }, autoplaySpeed);
  }

  function finishDrag() {
    if (!mouseDown) return;
    mouseDown = false;
    track.classList.remove('is-dragging');
    const x = endX - startX;
    const y = endY - startY;
    if (Math.abs(x) > Math.abs(y) && Math.abs(x) > 50) navigate(x > 0 ? -1 : 1);
  }

  root.querySelector('.store-carousel-prev').addEventListener('click', () => navigate(-1));
  root.querySelector('.store-carousel-next').addEventListener('click', () => navigate(1));
  root.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      navigate(event.key === 'ArrowLeft' ? -1 : 1);
    }
  });
  track.addEventListener('mousedown', (event) => {
    if (event.button !== 0) return;
    mouseDown = true;
    didDrag = false;
    startX = endX = event.clientX;
    startY = endY = event.clientY;
    track.classList.add('is-dragging');
  });
  track.addEventListener('mousemove', (event) => {
    if (!mouseDown) return;
    endX = event.clientX;
    endY = event.clientY;
    if (Math.abs(endX - startX) > Math.abs(endY - startY) && Math.abs(endX - startX) > 5) didDrag = true;
  });
  track.addEventListener('mouseup', finishDrag);
  track.addEventListener('mouseleave', finishDrag);
  track.addEventListener('click', (event) => {
    if (didDrag) { event.preventDefault(); didDrag = false; }
  }, true);
  track.addEventListener('dragstart', (event) => event.preventDefault());
  track.addEventListener('touchstart', (event) => {
    startX = event.changedTouches[0].clientX;
    startY = event.changedTouches[0].clientY;
  }, { passive: true });
  track.addEventListener('touchend', (event) => {
    const x = event.changedTouches[0].clientX - startX;
    const y = event.changedTouches[0].clientY - startY;
    if (Math.abs(x) > Math.abs(y) && Math.abs(x) > 50) navigate(x > 0 ? -1 : 1);
  }, { passive: true });

  measure();
  autoplay();
  const observer = new ResizeObserver(() => {
    cancelAnimationFrame(layoutFrame);
    layoutFrame = requestAnimationFrame(measure);
  });
  observer.observe(root);
  window.addEventListener('pagehide', () => {
    clearTimeout(transitionTimer);
    clearTimeout(autoplayTimer);
    cancelAnimationFrame(layoutFrame);
    observer.disconnect();
    imageObserver.disconnect();
  });
  window.addEventListener('pageshow', (event) => {
    if (!event.persisted) return;
    moving = false;
    measure();
    autoplay();
    observer.observe(root);
    document.querySelectorAll('.store-page .store-collection-image').forEach((image) => imageObserver.observe(image));
  });
}
