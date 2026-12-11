import { CART_KEY, MAX_QUANTITY, normalizeCart, cartTotal } from './cart.mjs';
import { productMarkup } from './views.mjs';
import { initStore } from './store.js';
import { initGallery } from './gallery.js';
import { initAuth, openAuth } from './auth.js';
import { bindProduct } from './product.js';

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
menu.addEventListener('click', e => {
  const button=e.target.closest('.mobile-submenu-toggle');
  if(button){const list=button.closest('.nav-item').querySelector('.subnav');list.hidden=!list.hidden;button.setAttribute('aria-expanded',String(!list.hidden));return;}
  if(e.target.closest('a'))closeMenu(false);
});
document.addEventListener('keydown', e => {
  if (menu.hidden) return;
  if (e.key === 'Escape') { e.preventDefault(); closeMenu(); }
  if (e.key === 'Tab') {
    const focusable = $$('a[href], button', menu).filter(el => !el.disabled && el.getClientRects().length);
    const first = focusable[0], last = focusable.at(-1);
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
});
matchMedia('(min-width: 992px)').addEventListener('change', event => { if (event.matches) closeMenu(false); });

initAuth({notify:toast,onOpen:()=>closeMenu(false)});
document.addEventListener('click', e => {
  const trigger=e.target.closest('[data-service]');
  if(trigger){e.preventDefault();openAuth(trigger.dataset.service);}
});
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
    if (!menu.hidden || document.querySelector('dialog[open]') || e.altKey || e.ctrlKey || e.metaKey || e.target.closest('input,textarea,select,button,a')) return;
    if (!['ArrowDown','ArrowUp','PageDown','PageUp','Home','End'].includes(e.key)) return;
    e.preventDefault();
    let current = panels.findIndex(panel => panel.getBoundingClientRect().top >= -innerHeight / 2);
    if (current < 0) current = panels.length - 1;
    const next = e.key === 'Home' ? 0 : e.key === 'End' ? panels.length - 1 : Math.max(0, Math.min(panels.length - 1, current + (/Down/.test(e.key) ? 1 : -1)));
    panels[next].scrollIntoView({ behavior:reducedMotion.matches?'instant':'smooth' });
  });
}

initStore();
initGallery();

const contactForm = $('.contact-form');
if (contactForm) contactForm.addEventListener('submit', e => { e.preventDefault(); toast('문의 전송 기능을 준비 중입니다.'); });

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
function purchaseDialog() { openAuth('login'); }

function renderCart() {
  const root=$('#cart-content');if(!root)return;
  if(!cart.length){root.innerHTML='<div class="cart-empty"><p class="cart-empty-title">장바구니에 담긴 상품이 없어요</p><p>원하는 상품을 담아보세요!</p><a class="button button-brand" href="/store/">상품 둘러보기</a></div>';return;}
  root.innerHTML=`<table class="cart-table"><thead><tr><th scope="col">상품 정보</th><th scope="col">수량</th><th scope="col">상품 금액</th><th scope="col"><span class="visually-hidden">삭제</span></th></tr></thead><tbody>${cart.map((item,i)=>{const p=products.find(p=>p.id===item.id);return `<tr><td><div class="cart-product"><a href="/shop/?idx=${p.id}"><img src="${p.images[0]}" alt="${escape(p.name)}"></a><div><a href="/shop/?idx=${p.id}">${escape(p.name)}</a>${item.option?`<small>${p.optionName}: ${escape(item.option)}</small>`:''}</div></div></td><td><div class="quantity-control"><button type="button" data-cart-step="-1" data-index="${i}" aria-label="${escape(p.name)} 수량 줄이기">−</button><input type="number" min="1" max="99" value="${item.quantity}" data-cart-quantity="${i}" aria-label="${escape(p.name)} 수량"><button type="button" data-cart-step="1" data-index="${i}" aria-label="${escape(p.name)} 수량 늘리기">+</button></div></td><td>${money(p.price*item.quantity)}</td><td><button type="button" class="cart-remove" data-cart-remove="${i}" aria-label="${escape(p.name)} 삭제">×</button></td></tr>`;}).join('')}</tbody></table><p class="cart-total">총 상품 금액 <strong>${money(cartTotal(cart,products))}</strong></p><div class="cart-actions"><a class="button" href="/store/">계속 쇼핑하기</a><button type="button" class="button button-brand" id="cart-checkout">주문하기</button></div>`;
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
    if(p){document.title=`${p.name} : GIWN`;productRoot.innerHTML=productMarkup(p);bindProduct(p,{notify:toast,openAuth,addToCart:item=>saveCart([...cart,item]),onBuy:()=>openAuth('login')});}
    else{document.title='상품을 찾을 수 없습니다 — GIWN';productRoot.innerHTML='<div class="message-page"><h1>상품을 찾을 수 없습니다.</h1><a class="button" href="/store/">Shop으로 돌아가기</a></div>';}
  }
  renderCart();
} catch {
  for(const element of [$('#product-content'),$('#cart-content')].filter(Boolean)) element.innerHTML=`<div class="message-page"><p>상품 정보를 불러오지 못했습니다.</p><a class="button" href="${escape(location.pathname+location.search)}">다시 불러오기</a></div>`;
}
addEventListener('storage',e=>{if(e.key===CART_KEY){cart=readCart();updateBadges();renderCart();}});
