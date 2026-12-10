import { CART_KEY, MAX_QUANTITY, normalizeCart, cartTotal } from './cart.mjs';
import { productMarkup } from './views.mjs';

const $ = (selector, within = document) => within.querySelector(selector);
const $$ = (selector, within = document) => [...within.querySelectorAll(selector)];
const escape = value => String(value).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[c]);
const money = n => Number(n).toLocaleString('ko-KR') + '원';
const origin = 'https://giwn3.imweb.me';
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let products = [];
let cart = [];
let toastTimer;

function toast(message) {
  const element = $('#toast');
  element.textContent = message;
  element.classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => element.classList.remove('visible'), 3500);
}

const dialog = $('.service-dialog');
function openDialog(html, lightbox = false) {
  closeMenu(false);
  $('#dialog-content').innerHTML = html;
  dialog.classList.toggle('lightbox', lightbox);
  if (!dialog.open) dialog.showModal();
}
$('.dialog-close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', e => { if (e.target === dialog) { const r = dialog.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close(); } });

const toggle = $('.menu-toggle');
const menu = $('#mobile-menu');
const scrim = $('.menu-scrim');
let menuPreviousFocus;
function openMenu() {
  menuPreviousFocus = document.activeElement;
  menu.hidden = false; menu.inert = false; scrim.hidden = false;
  document.body.classList.add('menu-open');
  toggle.setAttribute('aria-expanded', 'true');
  $('.menu-close').focus();
}
function closeMenu(restore = true) {
  const wasOpen = !menu.hidden;
  menu.hidden = true; menu.inert = true; scrim.hidden = true;
  document.body.classList.remove('menu-open');
  toggle.setAttribute('aria-expanded', 'false');
  if (restore && wasOpen) menuPreviousFocus?.focus();
}
toggle.addEventListener('click', () => menu.hidden ? openMenu() : closeMenu());
$('.menu-close').addEventListener('click', () => closeMenu());
scrim.addEventListener('click', () => closeMenu());
menu.addEventListener('click', e => { if (e.target.closest('a')) closeMenu(false); });
document.addEventListener('keydown', e => {
  if (menu.hidden) return;
  if (e.key === 'Escape') { e.preventDefault(); closeMenu(); }
  if (e.key === 'Tab') {
    const focusable = $$('a[href], button', menu).filter(el => !el.disabled && !el.hidden);
    const first = focusable[0], last = focusable.at(-1);
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
});
matchMedia('(min-width: 992px)').addEventListener('change', event => { if (event.matches) closeMenu(false); });

$$('[data-service="join"]').forEach(button => button.addEventListener('click', () => {
  openDialog(`<h2 id="dialog-title">회원가입</h2><p>GIWN 기존 회원 서비스에서 가입하실 수 있습니다. 로그인 화면에서 <strong>회원가입</strong>을 선택해 주세요.</p><a class="button button-brand" href="${origin}/?mode=login">기존 회원 서비스로 이동</a>`);
}));
$$('[data-unconfigured]').forEach(link => link.addEventListener('click', e => { e.preventDefault(); toast(`${link.dataset.unconfigured} 주소가 아직 등록되지 않았습니다.`); }));

if (document.body.classList.contains('home-page')) {
  document.documentElement.classList.add('home-scroll');
  const panels = $$('.hero-panel');
  const links = $$('.panel-nav a');
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) if (entry.isIntersecting && entry.intersectionRatio >= .5) {
      links.forEach(link => link.setAttribute('aria-current', String(link.hash === '#' + entry.target.id)));
    }
  }, { threshold: [.5, .7] });
  panels.forEach(panel => observer.observe(panel));
  const footerObserver = new IntersectionObserver(entries => $('.panel-nav').classList.toggle('footer-visible', entries[0].isIntersecting));
  footerObserver.observe($('.site-footer'));
  document.addEventListener('keydown', e => {
    if (!menu.hidden || dialog.open || e.altKey || e.ctrlKey || e.metaKey || e.target.closest('input,textarea,select,button,a')) return;
    if (!['ArrowDown','ArrowUp','PageDown','PageUp','Home','End'].includes(e.key)) return;
    e.preventDefault();
    let current = panels.findIndex(panel => panel.getBoundingClientRect().top >= -innerHeight / 2);
    if (current < 0) current = panels.length - 1;
    const next = e.key === 'Home' ? 0 : e.key === 'End' ? panels.length - 1 : Math.max(0, Math.min(panels.length - 1, current + (/Down/.test(e.key) ? 1 : -1)));
    panels[next].scrollIntoView({ behavior:reducedMotion.matches?'instant':'smooth' });
  });
}

function initCarousel() {
  const root = $('.lookbook'); if (!root) return;
  const track = $('.lookbook-track', root);
  const originals = $$('.lookbook-card', track);
  const count = originals.length;
  let index = 3;
  let paused = false, hovered = false, focused = false, dragging = false, distance = 0, startX = 0;
  const clone = node => { const el = node.cloneNode(true); el.setAttribute('aria-hidden','true'); el.setAttribute('tabindex','-1'); el.inert = true; $('img', el).loading = 'lazy'; return el; };
  originals.slice(-3).reverse().forEach(el => track.prepend(clone(el)));
  originals.slice(0,3).forEach(el => track.append(clone(el)));
  const cards = $$('.lookbook-card', track);
  function position(instant = false, offset = 0) {
    const cardWidth = cards[0].offsetWidth;
    const gap = parseFloat(getComputedStyle(track).gap);
    track.style.transition = instant ? 'none' : '';
    track.style.transform = `translateX(${root.clientWidth/2-cardWidth/2-index*(cardWidth+gap)+offset}px)`;
    cards.forEach((card,i) => card.classList.toggle('is-center', i===index));
  }
  function move(delta) { if (dragging) return; index = Math.max(0, Math.min(cards.length-1,index+delta)); position(); }
  $('.previous',root).addEventListener('click', () => move(-1));
  $('.next',root).addEventListener('click', () => move(1));
  const pause = $('.carousel-pause',root);
  pause.addEventListener('click', () => { paused=!paused; pause.setAttribute('aria-pressed',String(paused)); pause.setAttribute('aria-label',paused?'슬라이드 자동 재생 시작':'슬라이드 자동 재생 일시정지'); pause.textContent=paused?'▷':'Ⅱ'; });
  track.addEventListener('transitionend', e => { if (e.target !== track || e.propertyName!=='transform') return; if(index<3){index+=count;position(true);}else if(index>=count+3){index-=count;position(true);} });
  root.addEventListener('mouseenter', () => hovered=true);
  root.addEventListener('mouseleave', () => hovered=false);
  root.addEventListener('focusin', e => { focused=true; const card=e.target.closest('.lookbook-card'); if(card){index=cards.indexOf(card);position();} });
  root.addEventListener('focusout', e => { focused=root.contains(e.relatedTarget); });
  root.addEventListener('keydown', e => { if(e.key==='ArrowRight'){e.preventDefault();move(1);}if(e.key==='ArrowLeft'){e.preventDefault();move(-1);} });
  track.addEventListener('pointerdown', e => { if(e.button!==0)return; dragging=true;distance=0;startX=e.clientX; });
  track.addEventListener('pointermove', e => { if(!dragging)return;distance=e.clientX-startX;if(Math.abs(distance)>10){if(!track.hasPointerCapture(e.pointerId))track.setPointerCapture(e.pointerId);position(true,distance);} });
  function endDrag(){ if(!dragging)return;dragging=false;if(Math.abs(distance)>45)move(distance>0?-1:1);else position(); }
  track.addEventListener('pointerup',endDrag);track.addEventListener('pointercancel',()=>{dragging=false;position();});
  track.addEventListener('click',e=>{if(Math.abs(distance)>10){e.preventDefault();e.stopPropagation();distance=0;}},true);
  new ResizeObserver(()=>position(true)).observe(root);
  position(true);
  setInterval(()=>{if(!paused&&!hovered&&!focused&&!dragging&&!document.hidden&&!reducedMotion.matches&&root.getBoundingClientRect().bottom>0)move(1);},3000);
}
initCarousel();

$$('[data-category]').forEach(button => button.addEventListener('click', () => $$('[data-category]').forEach(b => b.setAttribute('aria-pressed', String(b===button)))));
$$('[data-lightbox]').forEach(button => button.addEventListener('click', () => openDialog(`<h2 id="dialog-title" class="visually-hidden">작품 크게 보기</h2><img class="lightbox-image" src="${button.dataset.lightbox}" alt="${escape(button.dataset.lightboxCaption)}"><p class="lightbox-caption">${escape(button.dataset.lightboxCaption)}</p>`,true)));

const contactForm = $('.contact-form');
if (contactForm && ['localhost','127.0.0.1','::1'].includes(location.hostname)) contactForm.addEventListener('submit', e => { e.preventDefault(); toast('로컬에서는 전송되지 않습니다. Netlify 배포 후 문의를 접수할 수 있습니다.'); });

function readCart() {
  try { return normalizeCart(JSON.parse(localStorage.getItem(CART_KEY) || '[]'), products); }
  catch { return []; }
}
function saveCart(next) {
  try { const safe = normalizeCart(next,products);localStorage.setItem(CART_KEY,JSON.stringify(safe));cart=safe;updateBadges();return true; }
  catch { toast('브라우저 저장 공간을 사용할 수 없습니다. 브라우저 설정을 확인해 주세요.');return false; }
}
function updateBadges() {
  const count=cart.reduce((sum,item)=>sum+item.quantity,0);
  $$('[data-cart-count]').forEach(badge=>{badge.textContent=String(count);badge.hidden=count===0;});
}
function purchaseDialog(items) {
  const safe=normalizeCart(items,products);
  openDialog(`<h2 id="dialog-title">주문 · 결제 안내</h2><p>주문과 결제는 기존 GIWN 쇼핑몰에서 진행합니다.</p><ul class="dialog-product-list">${safe.map(item=>{const p=products.find(p=>p.id===item.id);return `<li><a href="${origin}/shop/?idx=${p.id}">${escape(p.name)} 구매하기</a><small>${escape(item.option?`${p.optionName}: ${item.option} · `:'')}수량 ${item.quantity} · ${money(p.price*item.quantity)}</small></li>`;}).join('')}</ul><p>현재 선택한 옵션과 장바구니는 기존 쇼핑몰에 자동으로 전달되지 않습니다. 위 상품 링크에서 옵션과 수량을 다시 선택해 주세요.</p>`);
}

function bindProduct(p) {
  const form=$('.product-form');
  const quantity=$('#product-quantity');
  const option=$('#product-option');
  const update=()=>{
    const n=Number(quantity.value);
    $('#product-subtotal').textContent=money(p.price*(Number.isInteger(n)&&n>=1&&n<=MAX_QUANTITY?n:1));
    if(option)$('#quantity-row').classList.toggle('option-pending',!option.value);
  };
  quantity.addEventListener('input',update);
  option?.addEventListener('change',update);
  $$('[data-quantity-step]').forEach(button=>button.addEventListener('click',()=>{quantity.value=String(Math.max(1,Math.min(MAX_QUANTITY,(Number(quantity.value)||1)+Number(button.dataset.quantityStep))));update();}));
  form.addEventListener('submit', e=>{
    e.preventDefault();
    if(!form.reportValidity())return;
    const item={id:p.id,option:option?.value||'',quantity:Number(quantity.value)};
    if(!normalizeCart([item],products).length)return;
    if(e.submitter?.value==='buy'){purchaseDialog([item]);return;}
    if(saveCart([...cart,item]))openDialog('<h2 id="dialog-title">장바구니에 담았습니다.</h2><p>선택하신 상품이 이 브라우저의 장바구니에 저장되었습니다.</p><a class="button button-brand" href="/shop_cart/">장바구니 보기</a> <button type="button" class="button continue-shopping">계속 쇼핑하기</button>');
    $('.continue-shopping')?.addEventListener('click',()=>dialog.close());
  });
  $$('[data-product-image]').forEach(button=>button.addEventListener('click',()=>{$('#product-main-image').src=button.dataset.productImage;$$('[data-product-image]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));}));
  $('.share-button').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(location.href);toast('상품 링크를 복사했습니다.');}catch{openDialog(`<h2 id="dialog-title">상품 공유</h2><p><a href="${escape(location.href)}">${escape(location.href)}</a></p>`);}});
  const wish=$('.wish-button');
  let wished=false;
  try { wished=JSON.parse(localStorage.getItem('giwn.wishlist.v1')||'[]').includes(p.id); } catch { /* Optional browser-local preference. */ }
  const drawWish=()=>{wish.setAttribute('aria-pressed',String(wished));wish.setAttribute('aria-label',wished?'관심 상품에서 삭제':'관심 상품에 추가');wish.innerHTML=`${wished?'♥':'♡'} <span>${wished?1:0}</span>`;};
  drawWish();
  wish.addEventListener('click',()=>{try{const raw=JSON.parse(localStorage.getItem('giwn.wishlist.v1')||'[]');const list=Array.isArray(raw)?raw.filter(id=>products.some(p=>p.id===id)):[];const next=!wished;localStorage.setItem('giwn.wishlist.v1',JSON.stringify(next?[...new Set([...list,p.id])]:list.filter(id=>id!==p.id)));wished=next;drawWish();toast(wished?'이 브라우저의 관심 상품에 저장했습니다.':'관심 상품에서 삭제했습니다.');}catch{toast('브라우저 저장 공간을 사용할 수 없습니다.');}});
  $('#photo-reviews').addEventListener('change',e=>{$('#review-empty').textContent=e.target.checked?'등록된 포토 구매평이 없습니다.':'등록된 구매평이 없습니다.';});
  if(location.hash)requestAnimationFrame(()=>document.getElementById(location.hash.slice(1))?.scrollIntoView());
}

function renderCart() {
  const root=$('#cart-content');if(!root)return;
  if(!cart.length){root.innerHTML='<div class="cart-empty"><svg viewBox="0 0 60 60" aria-hidden="true"><path d="M14 20h32l3 34H11l3-34Z"/><path d="M23 23V14a7 7 0 0 1 14 0v9"/></svg><p>장바구니가 비어 있습니다.</p><a class="button" href="/store/">계속 쇼핑하기</a></div>';return;}
  root.innerHTML=`<table class="cart-table"><thead><tr><th scope="col">상품 정보</th><th scope="col">수량</th><th scope="col">상품 금액</th><th scope="col"><span class="visually-hidden">삭제</span></th></tr></thead><tbody>${cart.map((item,i)=>{const p=products.find(p=>p.id===item.id);return `<tr><td><div class="cart-product"><a href="/shop/?idx=${p.id}"><img src="${p.images[0]}" alt="${escape(p.name)}"></a><div><a href="/shop/?idx=${p.id}">${escape(p.name)}</a>${item.option?`<small>${p.optionName}: ${escape(item.option)}</small>`:''}</div></div></td><td><div class="quantity-control"><button type="button" data-cart-step="-1" data-index="${i}" aria-label="${escape(p.name)} 수량 줄이기">−</button><input type="number" min="1" max="99" value="${item.quantity}" data-cart-quantity="${i}" aria-label="${escape(p.name)} 수량"><button type="button" data-cart-step="1" data-index="${i}" aria-label="${escape(p.name)} 수량 늘리기">+</button></div></td><td>${money(p.price*item.quantity)}</td><td><button type="button" class="cart-remove" data-cart-remove="${i}" aria-label="${escape(p.name)} 삭제">×</button></td></tr>`;}).join('')}</tbody></table><p class="cart-total">총 상품 금액 <strong>${money(cartTotal(cart,products))}</strong></p><div class="cart-actions"><a class="button" href="/store/">계속 쇼핑하기</a><button type="button" class="button button-brand" id="cart-checkout">주문하기</button></div><p class="cart-service-note">장바구니는 이 브라우저에 저장됩니다. 주문·결제는 기존 GIWN 쇼핑몰에서 상품을 다시 선택해 진행합니다.</p>`;
  $$('[data-cart-step]',root).forEach(button=>button.addEventListener('click',()=>{const next=cart.map(item=>({...item}));const item=next[Number(button.dataset.index)];item.quantity=Math.max(1,Math.min(MAX_QUANTITY,item.quantity+Number(button.dataset.cartStep)));if(saveCart(next))renderCart();}));
  $$('[data-cart-quantity]',root).forEach(input=>input.addEventListener('change',()=>{const quantity=Number(input.value);if(!Number.isInteger(quantity)||quantity<1||quantity>MAX_QUANTITY){toast('수량은 1부터 99까지 선택해 주세요.');input.value=String(cart[Number(input.dataset.cartQuantity)].quantity);return;}const next=cart.map(item=>({...item}));next[Number(input.dataset.cartQuantity)].quantity=quantity;if(saveCart(next))renderCart();}));
  $$('[data-cart-remove]',root).forEach(button=>button.addEventListener('click',()=>{const next=cart.filter((_,i)=>i!==Number(button.dataset.cartRemove));if(saveCart(next)){renderCart();toast('상품을 장바구니에서 삭제했습니다.');}}));
  $('#cart-checkout').addEventListener('click',()=>purchaseDialog(cart));
}

try {
  const response=await fetch('/products.json');
  if(!response.ok)throw new Error('Products unavailable');
  products=await response.json();
  cart=readCart();updateBadges();
  const productRoot=$('#product-content');
  if(productRoot){
    const id=new URLSearchParams(location.search).get('idx');
    const p=products.find(p=>String(p.id)===id);
    if(p){document.title=`${p.name} — GIWN`;productRoot.innerHTML=productMarkup(p);bindProduct(p);}
    else{document.title='상품을 찾을 수 없습니다 — GIWN';productRoot.innerHTML='<div class="message-page"><h1>상품을 찾을 수 없습니다.</h1><a class="button" href="/store/">Shop으로 돌아가기</a></div>';}
  }
  renderCart();
} catch {
  for(const element of [$('#product-content'),$('#cart-content')].filter(Boolean)) element.innerHTML=`<div class="message-page"><p>상품 정보를 불러오지 못했습니다.</p><a class="button" href="${escape(location.pathname+location.search)}">다시 불러오기</a></div>`;
}
addEventListener('storage',e=>{if(e.key===CART_KEY){cart=readCart();updateBadges();renderCart();}});
