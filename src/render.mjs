import { renderHome } from './home-view.mjs';
import { renderStore } from './store-view.mjs';
import { renderAbout, renderBoard, renderWork } from './inner-pages.mjs';
const escape = value => String(value).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[c]);
const money = n => Number(n).toLocaleString('ko-KR') + '원';
const origin = 'https://giwn3.imweb.me';
const navItems = [
  { label:'About', path:'/artist/' }, { label:'Shop', path:'/store/' },
  { label:'Balance', path:'/23/', children:[['2019.2','/work-201902/'],['2018.2','/work-201802/']] },
  { label:'Package', path:'/27/' }, { label:'Review', path:'/26/' },
  { label:'Contact', path:'/21', children:[['Notice','/notice/'],['Q&A','/qna/'],['Exhibition','/exhibition/'],['Contact','/contact/']] }
];
const bag = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 7h14l1 14H4L5 7Z"/><path d="M9 8V5a3 3 0 0 1 6 0v3"/></svg>';

function header(data, active, isHome = false) {
  const links = navItems.map(n => `<li class="nav-item"><a href="${n.path}"${active === n.label ? ' aria-current="page"' : ''}>${n.label}</a>${n.children ? `<ul class="subnav">${n.children.map(([label, path]) => `<li><a href="${path}">${label}</a></li>`).join('')}</ul>` : ''}</li>`).join('');
  return `<a class="skip-link" href="#main">본문 바로가기</a>
  <header class="site-header"><div class="header-inner">
    <a class="logo ${isHome ? 'logo-home' : 'logo-inner'}" href="/" aria-label="GIWN 홈"><img src="${isHome ? data.logo : '/assets/giwn-logo-inner.png'}" alt="GIWN" width="153" height="69"></a>
    <nav class="desktop-nav" aria-label="주 메뉴"><ul>${links}</ul></nav>
    <div class="account-nav"><button type="button" data-service="login">Login</button><span>/</span><button type="button" data-service="join">Join</button><span>/</span><a href="/shop_cart/">Cart<span class="cart-count" data-cart-count hidden>0</span></a></div>
    <div class="mobile-controls"><a class="icon-button" href="/shop_cart/" aria-label="장바구니">${bag}<span data-cart-count class="mobile-cart-count" hidden>0</span></a><button class="menu-toggle icon-button" type="button" aria-label="메뉴 열기" aria-controls="mobile-menu" aria-expanded="false"><span></span><span></span><span></span></button></div>
  </div></header>
  <div class="menu-scrim" hidden></div><aside class="mobile-menu" id="mobile-menu" aria-label="모바일 메뉴" hidden inert>
    <button type="button" class="menu-close icon-button" aria-label="메뉴 닫기">×</button>
    <button class="mobile-profile" type="button" data-service="login"><span>로그인이 필요합니다.</span><span class="mobile-login-label">로그인</span></button>
    <nav aria-label="모바일 주 메뉴"><ul>${navItems.map(n=>`<li class="nav-item"><div class="mobile-nav-row"><a href="${n.path}"${active===n.label?' aria-current="page"':''}>${n.label}</a>${n.children?`<button type="button" class="mobile-submenu-toggle" aria-label="${n.label} 하위 메뉴" aria-expanded="false"></button>`:''}</div>${n.children?`<ul class="subnav" hidden>${n.children.map(([label,path])=>`<li><a href="${path}">- ${label}</a></li>`).join('')}</ul>`:''}</li>`).join('')}</ul></nav>
  </aside>`;
}

function footer() {
  return `<footer class="site-footer"><div class="mobile-footer">
    <div class="mobile-footer-widget mobile-footer-rule" aria-hidden="true"><hr></div>
    <div class="mobile-footer-spacer footer-spacer-top" aria-hidden="true"></div>
    <div class="mobile-footer-widget social-links"><a href="/#">Instagram</a><span>Behance</span><a href="/#">Vimeo</a></div>
    <div class="mobile-footer-widget"><p>GIWN / CEO: 신민경<br>Business License: 000-00-00000<br>Communication Sales Business Report: 0000-Seoul-0000<br>Address: Seoul, Korea</p></div>
    <div class="mobile-footer-widget"><p><strong>CS: +82 (0)0-000-0000<br>(AM10 - PM5, Lunch PM1 - PM2,&nbsp;<br>Weedend and Holiday Off)</strong></p></div>
    <div class="mobile-footer-widget"><p>All Photo by ⓒ Tom Crew on Unsplash <a href="https://unsplash.com/@tomcrewceramics" target="_blank" rel="noopener noreferrer"><u>view</u></a></p></div>
    <div class="mobile-footer-widget mobile-footer-legal"><p><a href="${origin}/?mode=policy">Terms of Use</a> ㅣ <a href="${origin}/?mode=privacy">Privacy</a></p><p class="mobile-footer-hosting"><a href="https://imweb.me/" target="_blank" rel="noopener noreferrer">Hosting by Imweb</a></p></div>
    <div class="mobile-footer-spacer footer-spacer-bottom" aria-hidden="true"></div>
  </div><div class="footer-bottom source-footer"><div class="footer-inner"><div class="footer-column">
    <div class="footer-empty-social" aria-hidden="true"><div></div></div>
    <div class="footer-custom"><div class="footer-custom-text" aria-hidden="true"><div></div></div><div class="footer-policy"><ul><li><a href="${origin}/?mode=policy">이용약관</a></li><li class="footer-privacy"><a href="${origin}/?mode=privacy">개인정보처리방침</a></li></ul></div><div class="footer-company"><p><span>대표자 이메일: tlsduds2144@gmail.com</span><span>호스팅 제공자: (주)아임웹</span></p></div></div>
  </div></div></div></footer>`;
}

function shell(data, { title='GIWN', active='', body='', bodyClass='', description='기운을 읽고, 균형을 입어 오늘의 오브제가 되다. Know Your Energy — Wear Your Balance — GIWN.', head='' } = {}) {
  return `<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><meta name="theme-color" content="#c8cbd4"><title>${escape(title)}</title><meta name="description" content="${escape(description)}"><meta property="og:title" content="${escape(title)}"><meta property="og:description" content="${escape(description)}"><meta property="og:type" content="website"><meta property="og:image" content="/assets/home-desktop-1.jpg"><link rel="icon" href="/assets/favicon-original.png" type="image/png" sizes="196x196"><link rel="apple-touch-icon-precomposed" href="/assets/apple-touch-original.png" sizes="152x152"><link rel="preload" href="/assets/fonts/libre-baskerville-regular.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="/styles.css"><link rel="stylesheet" href="/fidelity.css"><link rel="stylesheet" href="/auth.css">${head}<script type="module" src="/app.js"></script></head>
  <body class="${bodyClass}">${header(data, active, bodyClass === 'home-page')}${body}${footer()}
  <dialog class="service-dialog" aria-labelledby="dialog-title"><button type="button" class="dialog-close icon-button" aria-label="닫기">×</button><div id="dialog-content"></div></dialog>
  <div id="toast" class="toast" role="status" aria-live="polite"></div>
  </body></html>`;
}

function home(data) {
  return shell(data, { bodyClass:'home-page', head:`<link rel="stylesheet" href="/home.css"><link rel="preload" as="image" href="${data.home.desktop[0].image}" media="(min-width:992px)"><link rel="preload" as="image" href="${data.home.mobile[0].image}" media="(max-width:991px)">`, body:renderHome(data) });
}

function store(data) { return shell(data, { title:'Cera — Mix :: Store', active:'Shop', head:'<link rel="stylesheet" href="/store.css">', body:renderStore(data) }); }

function about(data) { return shell(data, { title:'Cera — Mix :: Artist', active:'About', head:'<link rel="stylesheet" href="/inner-pages.css">', body:renderAbout(data) }); }

function blank(data, title) {
  return shell(data, { title:'GIWN', active:title, body:`<main id="main" class="empty-page" aria-label="${title}" tabindex="-1"></main>` });
}

function board(data, title) { return shell(data, { title:`Cera — Mix :: ${title}`, active:'Contact', head:'<link rel="stylesheet" href="/inner-pages.css">', body:renderBoard(title) }); }

function contact(data) {
  return shell(data, { title:'Cera — Mix :: Contact', active:'Contact', body:`<main id="main" class="contact-page narrow-page" tabindex="-1"><div class="contact-heading"><h1>Contact</h1></div><p class="contact-intro">I'm a Paragraph. Click here to add your own text and edit me. It’s easy. Just click “Edit Text” or double click me and you can start adding your own content and make changes to the font.</p><div class="contact-information"><p><strong>Telephone (10:00 - 17:00, Weedend&amp;Holiday Off)</strong><br>+82 (0)2-123-4567</p><p><strong>E-mail</strong><br>ceramix@gmail.com</p><p><strong>Address</strong><br>Seoul, Korea</p><p><strong>SNS</strong><br><a href="#">Instagram</a> / <a href="#">Behance</a> / <a href="#">Vimeo</a></p></div><div class="contact-heading contact-inquire"><h2>Inquire</h2></div>
  <form name="giwn-contact" class="contact-form" data-ui-only="true" novalidate><div class="contact-field"><label for="contact-name">Name</label><input id="contact-name" name="name" autocomplete="name" type="text"></div><div class="contact-field"><label for="contact-email">E-mail</label><input type="text" id="contact-email" name="email" autocomplete="email"></div><div class="contact-field"><label for="contact-message">Message</label><textarea id="contact-message" name="message" rows="3"></textarea></div><button class="button contact-submit" type="submit">Contact</button></form></main>` });
}

function archive(data, year) { return shell(data, { title:`Cera — Mix :: Work :: ${year}`, active:'Balance', head:'<link rel="stylesheet" href="/inner-pages.css">', body:renderWork(data, year) }); }

function product(data) {
  return shell(data, { title:'GIWN', active:'Shop', head:'<link rel="stylesheet" href="/product.css">', body:`<main id="main" class="product-page" tabindex="-1"><div id="product-content" aria-live="polite"><p class="loading-message">상품을 불러오는 중입니다.</p></div><noscript><p>상품 옵션을 선택하려면 JavaScript를 켜 주세요. <a href="${origin}/store">기존 GIWN 쇼핑몰 보기</a></p></noscript></main>` });
}

export { productMarkup } from './product-view.mjs';

export function renderPages(data) {
  return {
    'index.html':home(data), 'store/index.html':store(data), 'artist/index.html':about(data),
    '23/index.html':blank(data,'Balance'), '27/index.html':blank(data,'Package'), '26/index.html':blank(data,'Review'),
    'notice/index.html':board(data,'Notice'), 'qna/index.html':board(data,'Q&A'), 'exhibition/index.html':board(data,'Exhibition'),
    'contact/index.html':contact(data),
    'contact/success/index.html':shell(data,{title:'문의 접수 — GIWN',active:'Contact',body:'<main id="main" class="message-page" tabindex="-1"><h1>Thank you.</h1><p>문의가 접수되었습니다.</p><a class="button" href="/contact/">Contact로 돌아가기</a></main>'}),
    'work-201902/index.html':archive(data,'2019.2'), 'work-201802/index.html':archive(data,'2018.2'),
    'shop/index.html':product(data), 'shop_view/index.html':product(data),
    'shop_cart/index.html':shell(data,{title:'GIWN',body:'<main id="main" class="cart-page" tabindex="-1"><h1>장바구니</h1><div id="cart-content" aria-live="polite"><p class="loading-message">장바구니를 불러오는 중입니다.</p></div><noscript><p>장바구니를 사용하려면 JavaScript를 켜 주세요.</p></noscript></main>'}),
    '404.html':shell(data,{title:'페이지를 찾을 수 없습니다 — GIWN',body:'<main id="main" class="message-page" tabindex="-1"><h1>Page not found.</h1><p>요청하신 페이지를 찾을 수 없습니다.</p><a class="button" href="/">홈으로 돌아가기</a></main>'})
  };
}
