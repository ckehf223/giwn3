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
    <div class="account-nav"><a href="${origin}/?mode=login">Login</a><span>/</span><button type="button" data-service="join">Join</button><span>/</span><a href="/shop_cart/">Cart<span class="cart-count" data-cart-count hidden>0</span></a></div>
    <div class="mobile-controls"><a class="icon-button" href="/shop_cart/" aria-label="장바구니">${bag}<span data-cart-count class="mobile-cart-count" hidden>0</span></a><button class="menu-toggle icon-button" type="button" aria-label="메뉴 열기" aria-controls="mobile-menu" aria-expanded="false"><span></span><span></span><span></span></button></div>
  </div></header>
  <div class="menu-scrim" hidden></div><aside class="mobile-menu" id="mobile-menu" aria-label="모바일 메뉴" hidden inert>
    <div class="menu-top"><a href="/">GIWN</a><button type="button" class="menu-close icon-button" aria-label="메뉴 닫기">×</button></div>
    <div class="mobile-account"><a href="${origin}/?mode=login">Login</a><button type="button" data-service="join">Join</button><a href="/shop_cart/">Cart</a></div>
    <nav aria-label="모바일 주 메뉴"><ul>${links}</ul></nav>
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
  return `<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><meta name="theme-color" content="#c8cbd4"><title>${escape(title)}</title><meta name="description" content="${escape(description)}"><meta property="og:title" content="${escape(title)}"><meta property="og:description" content="${escape(description)}"><meta property="og:type" content="website"><meta property="og:image" content="/assets/home-desktop-1.jpg"><link rel="icon" href="/assets/favicon-original.png" type="image/png" sizes="196x196"><link rel="apple-touch-icon-precomposed" href="/assets/apple-touch-original.png" sizes="152x152"><link rel="preload" href="/assets/fonts/libre-baskerville-regular.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="/styles.css"><link rel="stylesheet" href="/fidelity.css">${head}<script type="module" src="/app.js"></script></head>
  <body class="${bodyClass}">${header(data, active, bodyClass === 'home-page')}${body}${footer()}
  <dialog class="service-dialog" aria-labelledby="dialog-title"><button type="button" class="dialog-close icon-button" aria-label="닫기">×</button><div id="dialog-content"></div></dialog>
  <div id="toast" class="toast" role="status" aria-live="polite"></div>
  </body></html>`;
}

function home(data) {
  const picture = i => `<picture><source media="(max-width: 991px)" srcset="${data.home.mobile[i].image}"><img class="hero-background" src="${data.home.desktop[i].image}" alt="" ${i ? 'loading="lazy"' : 'fetchpriority="high"'}></picture>`;
  return shell(data, { bodyClass:'home-page', head:`<link rel="preload" as="image" href="${data.home.desktop[0].image}" media="(min-width: 992px)"><link rel="preload" as="image" href="${data.home.mobile[0].image}" media="(max-width: 991px)">`, body:`
  <main id="main" class="home-panels" tabindex="-1">
    <section class="hero-panel" id="energy" aria-label="Know Your Energy">${picture(0)}<div class="hero-content hero-intro"><h1><span>Know Your Energy —</span><span>Wear Your Balance —</span></h1><p class="hero-own">— Become Your Own</p><a class="hero-button" href="/store/">Meet Your — GIWN</a></div></section>
    <section class="hero-panel" id="balance" aria-label="기운의 이야기">${picture(1)}<div class="hero-content hero-story"><h2><strong>기운</strong>을 읽고, <strong>균형</strong>을 입어<br>오늘의 <strong>'오브제'</strong>가 되다.</h2><div class="story-copy"><p>수천 년 흘러온, 인간 고유의 데이터.<br>네 개의 숫자는 곧 나를 표현합니다.<br>나고, 타고, 쌓이고, 맺히고, 스며들어, 다시 납니다.<br>오행의 균형으로 나를 읽는 언어, 기운(氣運).<br>기운은 그 언어를 하나의 오브제로 옮깁니다.<br>넘치는 쪽과 비어 있는 쪽을 읽고, 필요한 균형을 손목 위에 둡니다.</p><p class="story-closing">매일 곁에 머무는, 단 하나의 오브제.</p></div><a class="hero-button" href="/artist/">Balance — GIWN</a></div></section>
    <section class="hero-panel" id="element" aria-label="Wear Your Balance">${picture(2)}<div class="hero-content hero-element"><p>Wear Your Balance<br><em><s>your element</s></em></p></div></section>
  </main><nav class="panel-nav" aria-label="메인 화면 선택"><a href="#energy" aria-label="첫 번째 화면" aria-current="true"></a><a href="#balance" aria-label="두 번째 화면"></a><a href="#element" aria-label="세 번째 화면"></a></nav>` });
}

function store(data) {
  return shell(data, { title:'Shop — GIWN', active:'Shop', body:`<main id="main" class="store-page" tabindex="-1">
  <section class="lookbook" aria-label="이미지 슬라이드" aria-roledescription="캐러셀"><div class="lookbook-track">${data.carousel.map((src,i)=>`<a class="lookbook-card" href="/shop/?idx=${[1,2,3,4,5,1][i]}" aria-label="GIWN 컬렉션 ${i+1} 상세 보기"><img src="${src}" alt="GIWN 원석 팔찌 컬렉션 ${i+1}" ${i>2?'loading="lazy"':'fetchpriority="high"'} draggable="false"></a>`).join('')}</div><button type="button" class="carousel-control previous" aria-label="이전 이미지">‹</button><button type="button" class="carousel-control next" aria-label="다음 이미지">›</button><button type="button" class="carousel-pause" aria-label="슬라이드 자동 재생 일시정지" aria-pressed="false">Ⅱ</button></section>
  <div class="collections">${data.collections.map((p,i)=>`<section class="collection ${i%2?'image-left':'image-right'}"><a href="/shop/?idx=${p.productId}" class="collection-image"><img src="${p.image}" alt="${escape(p.title)} 원석 팔찌" width="640" height="640" loading="lazy"></a><div class="collection-copy"><h1>${escape(p.title)}</h1><p>${escape(p.description)}</p><a class="detail-link" href="/shop/?idx=${p.productId}">view detail</a></div></section>`).join('')}</div></main>` });
}

function about(data) {
  return shell(data, { title:'About — GIWN', active:'About', body:`<main id="main" class="about-page narrow-page" tabindex="-1"><div class="about-copy">${data.about.blocks.slice(0,2).join('')}<img class="artist-image" src="${data.about.image}" width="900" height="675" alt="Tom's Ceramic Lab. 작업실">${data.about.blocks.slice(2).join('')}<div class="about-links"><a href="/work-201902/">Work &gt;</a><a href="/store/">Store &gt;</a></div></div></main>` });
}

function blank(data, title) {
  return shell(data, { title:`${title} — GIWN`, active:title, body:`<main id="main" class="empty-page" aria-label="${title}" tabindex="-1"></main>` });
}

function board(data, title) {
  return shell(data, { title:`${title} — GIWN`, active:'Contact', body:`<main id="main" class="board-page narrow-page" tabindex="-1"><h1>${title}</h1>${title==='Exhibition'?'<nav class="board-categories" aria-label="전시 분류"><button type="button" data-category="All" aria-pressed="true">All</button><button type="button" data-category="Domestic" aria-pressed="false">Domestic</button><button type="button" data-category="Overseas" aria-pressed="false">Overseas</button></nav>':''}<div class="board-empty"><svg viewBox="0 0 80 64" aria-hidden="true"><path d="M18 3h44l15 30v26H3V33L18 3Z"/><path d="M3 33h21l7 7h18l7-7h21"/></svg><p>게시물이 없습니다.</p><a href="${origin}/?mode=login" class="button button-brand">글쓰기</a></div></main>` });
}

function contact(data) {
  return shell(data, { title:'Cera — Mix :: Contact', active:'Contact', body:`<main id="main" class="contact-page narrow-page" tabindex="-1"><div class="contact-heading"><h1>Contact</h1></div><p class="contact-intro">I'm a Paragraph. Click here to add your own text and edit me. It’s easy. Just click “Edit Text” or double click me and you can start adding your own content and make changes to the font.</p><div class="contact-information"><p><strong>Telephone (10:00 - 17:00, Weedend&amp;Holiday Off)</strong><br>+82 (0)2-123-4567</p><p><strong>E-mail</strong><br>ceramix@gmail.com</p><p><strong>Address</strong><br>Seoul, Korea</p><p><strong>SNS</strong><br><a href="#">Instagram</a> / <a href="#">Behance</a> / <a href="#">Vimeo</a></p></div><div class="contact-heading contact-inquire"><h2>Inquire</h2></div>
  <form name="giwn-contact" class="contact-form" data-ui-only="true" novalidate><div class="contact-field"><label for="contact-name">Name</label><input id="contact-name" name="name" autocomplete="name" type="text"></div><div class="contact-field"><label for="contact-email">E-mail</label><input type="text" id="contact-email" name="email" autocomplete="email"></div><div class="contact-field"><label for="contact-message">Message</label><textarea id="contact-message" name="message" rows="3"></textarea></div><button class="button contact-submit" type="submit">Contact</button></form></main>` });
}

function archive(data, year) {
  const card = (item,i) => `<article class="archive-card"><button type="button" class="archive-image" data-lightbox="${item.fullImage}" data-lightbox-caption="${escape(item.title)}" aria-label="작품 이미지 ${i+1} 크게 보기"><img src="${item.image}" alt="${escape(item.title)}" loading="lazy"></button><div class="archive-caption"><h2>${escape(item.title)}</h2><p>${escape(item.body)}</p></div></article>`;
  const columns = [0,1].map(column=>`<div class="archive-column">${data.gallery.map((item,i)=>i%2===column?card(item,i):'').join('')}</div>`).join('');
  return shell(data, { title:`Work ${year} — GIWN`, active:'Balance', body:`<main id="main" class="archive-page" tabindex="-1"><nav class="archive-nav" aria-label="작업 연도"><a href="/work-201902/"${year==='2019.2'?' aria-current="page"':''}>2019.2</a><a href="/work-201802/"${year==='2018.2'?' aria-current="page"':''}>2018.2</a></nav><div class="archive-grid">${columns}</div></main>` });
}

function product(data) {
  return shell(data, { title:'Shop — GIWN', active:'Shop', body:`<main id="main" class="product-page" tabindex="-1"><div id="product-content" aria-live="polite"><p class="loading-message">상품을 불러오는 중입니다.</p></div><noscript><p>상품 옵션을 선택하려면 JavaScript를 켜 주세요. <a href="${origin}/store">기존 GIWN 쇼핑몰 보기</a></p></noscript></main>` });
}

export function productMarkup(p) {
  return `<div class="product-top"><div class="product-gallery"><img id="product-main-image" class="product-main-image" src="${p.images[0]}" alt="${escape(p.name)}" fetchpriority="high">${p.images.length>1?`<div class="product-thumbnails">${p.images.map((src,i)=>`<button type="button" data-product-image="${src}" aria-label="상품 이미지 ${i+1}" aria-pressed="${i===0}"><img src="${src}" alt=""></button>`).join('')}</div>`:''}</div><div class="product-info"><div class="product-heading"><h1>${escape(p.name)}${p.originalPrice?'<span class="sale-badge">SALE</span>':''}</h1><button type="button" class="share-button icon-button" aria-label="상품 링크 복사"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="18" cy="4" r="3"/><circle cx="5" cy="12" r="3"/><circle cx="18" cy="20" r="3"/><path d="m8 10 7-4M8 14l7 4"/></svg></button></div><p class="product-price">${money(p.price)}${p.originalPrice?` <del>${money(p.originalPrice)}</del>`:''}</p><div class="product-summary">${p.summary}</div><div class="shipping-options"><label for="shipping-method">배송 방법</label><select id="shipping-method"><option>택배</option></select><label for="shipping-payment">배송비 결제</label><select id="shipping-payment"><option>선결제</option></select></div><div class="shipping-notice"><span>배송</span><p>택배 · 기본 무료<br>0원 이상 구매 시 무료배송</p></div><form class="product-form" data-product-id="${p.id}">${p.hasOption?`<label class="option-label" for="product-option">${p.optionName} *</label><select id="product-option" name="option" required><option value="">${p.optionName} (필수)</option>${p.options.map(o=>`<option value="${escape(o)}">${escape(o)}</option>`).join('')}</select>`:''}<div class="quantity-row${p.hasOption?' option-pending':''}" id="quantity-row"><label for="product-quantity">수량</label><div class="quantity-control"><button type="button" data-quantity-step="-1" aria-label="수량 줄이기">−</button><input type="number" id="product-quantity" name="quantity" value="1" min="1" max="99" step="1" required><button type="button" data-quantity-step="1" aria-label="수량 늘리기">+</button></div><output id="product-subtotal">${money(p.price)}</output></div><div class="product-actions"><button type="submit" name="intent" value="buy" class="button button-brand">구매하기</button><button type="submit" name="intent" value="cart" class="button">장바구니</button><button type="button" class="button wish-button" aria-label="관심 상품에 추가" aria-pressed="false">♡ <span>0</span></button></div></form></div></div>
  <nav class="product-tabs" aria-label="상품 정보"><a href="#prod_detail_detail">상세정보</a><a href="#prod_detail_review">구매평 (0)</a><a href="#prod_detail_qna">Q&amp;A (0)</a></nav><section id="prod_detail_detail" class="product-details">${p.detail}</section><section id="prod_detail_review" class="product-reviews"><h2>구매평 (0)</h2><div class="review-guide"><p>구매평은 구매자만 작성할 수 있고, 삭제 전까지 기간 제한 없이 게시돼요.<br>별점은 5점 만점으로 표시돼요.<br>운영자가 뽑은 베스트 구매평은 배지와 함께 상단에, 워스트 구매평은 하단에 노출돼요.<br>포토 구매평이 일반 구매평보다 먼저 보일 수 있어요.<br>삭제 기준과 이의제기 절차는 운영사 내부 규칙을 따라요.</p></div><a class="button button-brand" href="${origin}/shop/?idx=${p.id}#prod_detail_review">구매평 작성</a><label class="photo-review-filter"><input type="checkbox" id="photo-reviews"> 포토 구매평만 보기</label><p class="empty-message" id="review-empty">등록된 구매평이 없습니다.</p></section><section id="prod_detail_qna" class="product-qna"><h2>Q&amp;A (0)</h2><p>구매하시려는 상품에 대해 궁금한 점이 있으면 문의주세요.</p><a class="button" href="${origin}/shop/?idx=${p.id}#prod_detail_qna">상품문의</a> <a class="button" href="/contact/">1:1 문의</a><p class="empty-message">등록된 문의가 없습니다.</p></section>`;
}

export function renderPages(data) {
  return {
    'index.html':home(data), 'store/index.html':store(data), 'artist/index.html':about(data),
    '23/index.html':blank(data,'Balance'), '27/index.html':blank(data,'Package'), '26/index.html':blank(data,'Review'),
    'notice/index.html':board(data,'Notice'), 'qna/index.html':board(data,'Q&A'), 'exhibition/index.html':board(data,'Exhibition'),
    'contact/index.html':contact(data),
    'contact/success/index.html':shell(data,{title:'문의 접수 — GIWN',active:'Contact',body:'<main id="main" class="message-page" tabindex="-1"><h1>Thank you.</h1><p>문의가 접수되었습니다.</p><a class="button" href="/contact/">Contact로 돌아가기</a></main>'}),
    'work-201902/index.html':archive(data,'2019.2'), 'work-201802/index.html':archive(data,'2018.2'),
    'shop/index.html':product(data), 'shop_view/index.html':product(data),
    'shop_cart/index.html':shell(data,{title:'Cart — GIWN',body:'<main id="main" class="cart-page" tabindex="-1"><h1>장바구니</h1><div id="cart-content" aria-live="polite"><p class="loading-message">장바구니를 불러오는 중입니다.</p></div><noscript><p>장바구니를 사용하려면 JavaScript를 켜 주세요.</p></noscript></main>'}),
    '404.html':shell(data,{title:'페이지를 찾을 수 없습니다 — GIWN',body:'<main id="main" class="message-page" tabindex="-1"><h1>Page not found.</h1><p>요청하신 페이지를 찾을 수 없습니다.</p><a class="button" href="/">홈으로 돌아가기</a></main>'})
  };
}
