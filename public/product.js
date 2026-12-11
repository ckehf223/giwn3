const money = (value) => `${Number(value).toLocaleString('ko-KR')}원`;

export function bindProduct(p, { notify = () => {}, openAuth = () => {}, addToCart = () => {}, onBuy = () => {} } = {}) {
  const root = document.querySelector('.product-fidelity');
  if (!root) return;
  const form = root.querySelector('.pf-form');
  const quantity = root.querySelector('#product-quantity');
  const option = root.querySelector('#product-option');
  const panel = root.querySelector('.pf-option-panel');
  const mobile = () => matchMedia('(max-width:991px)').matches;
  let previousFocus;
  let previousOverflow;
  let previousImageStyle;
  const setOpen = (value) => {
    if (value) {
      previousFocus = document.activeElement;
      previousOverflow = document.body.style.overflow;
      const image = root.querySelector('#product-main-image');
      previousImageStyle = image.getAttribute('style');
      const frozenSize = Math.ceil(image.getBoundingClientRect().width);
      image.style.width = `${frozenSize}px`;
      image.style.height = `${frozenSize}px`;
      document.body.style.overflow = 'hidden';
    } else if (form.classList.contains('is-open')) {
      document.body.style.overflow = previousOverflow || '';
      const image = root.querySelector('#product-main-image');
      if (previousImageStyle === null) image.removeAttribute('style');
      else image.setAttribute('style', previousImageStyle || '');
    }
    form.classList.toggle('is-open', value);
    panel.setAttribute('aria-hidden', String(mobile() && !value));
    if (!value) previousFocus?.focus({ preventScroll: true });
  };
  const update = () => {
    const count = Math.max(1, Math.min(99, Number(quantity.value) || 1));
    root.querySelector('#product-subtotal').textContent = money(p.price * count);
    root.querySelector('#quantity-row').classList.toggle('pf-option-pending', Boolean(option && !option.value));
  };
  quantity.addEventListener('input', update);
  quantity.addEventListener('change', () => { quantity.value = String(Math.max(1, Math.min(99, Math.floor(Number(quantity.value) || 1)))); update(); });
  option?.addEventListener('change', update);
  root.querySelectorAll('[data-quantity-step]').forEach((button) => button.addEventListener('click', () => {
    quantity.value = String(Math.max(1, Math.min(99, (Number(quantity.value) || 1) + Number(button.dataset.quantityStep))));
    update();
  }));
  root.querySelectorAll('.pf-option-close,.pf-option-backdrop').forEach((button) => button.addEventListener('click', () => setOpen(false)));
  root.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && form.classList.contains('is-open')) { event.preventDefault(); setOpen(false); }
    if (event.key === 'Tab' && mobile() && form.classList.contains('is-open')) {
      const controls=[...form.querySelectorAll('.pf-option-panel button,.pf-option-panel select,.pf-option-panel input,.pf-mobile-actions button')].filter(element=>!element.disabled&&element.getClientRects().length);
      const first=controls[0],last=controls.at(-1);
      if(event.shiftKey&&document.activeElement===first){event.preventDefault();last?.focus();}
      else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first?.focus();}
    }
  });
  form.noValidate = true;
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (mobile() && !form.classList.contains('is-open')) { setOpen(true); return; }
    if (!form.reportValidity()) return;
    const count = Number(quantity.value);
    if (!Number.isInteger(count) || count < 1 || count > 99) return;
    const item = { id: p.id, option: option?.value || '', quantity: count };
    if (event.submitter?.value === 'buy') { onBuy(item); return; }
    const saved = await addToCart(item);
    if (saved === false) return;
    setOpen(false);
    root.querySelector('.pf-cart-dialog').showModal();
  });
  root.querySelectorAll('.pf-wish,.pf-review-write,.pf-qna-write').forEach((button) => button.addEventListener('click', () => openAuth('login')));
  root.querySelectorAll('[data-product-image]').forEach((button) => button.addEventListener('click', () => {
    root.querySelector('#product-main-image').src = button.dataset.productImage;
    root.querySelectorAll('[data-product-image]').forEach((other) => other.setAttribute('aria-pressed', String(button === other)));
  }));
  const share = root.querySelector('.pf-share-dialog');
  const url = location.href;
  share.querySelector('input').value = url;
  const destinations = {
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
    twitter: `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(p.name)}`,
    line: `https://social-plugins.line.me/lineit/share?url=${encodeURIComponent(url)}`,
    band: `https://band.us/plugin/share?body=${encodeURIComponent(`${p.name} ${url}`)}&route=${encodeURIComponent(url)}`,
    naver: `https://share.naver.com/web/shareView?url=${encodeURIComponent(url)}&title=${encodeURIComponent(p.name)}`,
  };
  share.querySelectorAll('[data-share]').forEach((link) => { link.href = destinations[link.dataset.share]; });
  root.querySelectorAll('.pf-share').forEach((button) => button.addEventListener('click', () => share.showModal()));
  share.querySelector('[data-share-kakao]').addEventListener('click', async () => {
    if (navigator.share) {
      try { await navigator.share({ title: p.name, url }); } catch { /* The user may dismiss the share sheet. */ }
    } else {
      try { await navigator.clipboard.writeText(url); notify('공유할 상품 URL이 복사되었습니다.'); }
      catch { const input = share.querySelector('input'); input.focus(); input.select(); }
    }
  });
  share.querySelectorAll('.pf-copy').forEach((button) => button.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(url); notify('URL이 복사되었습니다.'); }
    catch { const input = share.querySelector('input'); input.focus(); input.select(); notify('주소를 선택했습니다. 복사해 주세요.'); }
  }));
  root.querySelectorAll('dialog').forEach((dialog) => {
    dialog.querySelector('.pf-modal-close').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', (event) => { if (event.target === dialog) { const rect = dialog.getBoundingClientRect(); if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close(); } });
  });
  root.querySelector('.pf-continue').addEventListener('click', () => root.querySelector('.pf-cart-dialog').close());
  root.querySelector('#photo-reviews').addEventListener('change', (event) => { root.querySelector('#review-empty').textContent = event.target.checked ? '등록된 포토 구매평이 없습니다.' : '등록된 구매평이 없습니다.'; });
  root.querySelector('#shipping-method').addEventListener('change', (event) => {
    const label = event.target.selectedOptions[0].textContent;
    root.querySelector('#pf-delivery-method').textContent = `${label} · 기본 무료`;
  });
  root.querySelectorAll('.pf-tabs a').forEach((link) => link.addEventListener('click', () => { root.querySelectorAll('.pf-tabs a').forEach((other) => other.classList.toggle('is-active', other === link)); }));
  const breakpoint = matchMedia('(max-width:991px)');
  breakpoint.addEventListener('change', () => { setOpen(false); });
  if (location.hash) requestAnimationFrame(() => document.getElementById(location.hash.slice(1))?.scrollIntoView());
  update();
}
