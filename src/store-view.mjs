const escapeHtml = (value = '') => String(value).replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character]));

// These spaces and line breaks are part of the original Shop text widgets.
const headings = [
  '<strong>목[木]</strong> — Wood ; Growth &amp; Start',
  '<strong>화[火]</strong> — Fire ; Passion &amp; Presence',
  '<strong>토[土]</strong> — Earth ; Balance &amp; Faith',
  '<strong>금[金]</strong> — Metal ; Control &amp; Decision',
  '<strong>수[水]</strong> — Water ; Insight &amp; Wisdom',
  '<strong>청룡[流]&nbsp;</strong>— East ; Thrive Navy',
  '<strong>백호[斷]</strong>&nbsp; — West ; Force Gray',
  '<strong>주작[炎]</strong> — Metal ; Control &amp; Decision',
  '<strong>현무[靜]</strong> — Water ; Insight &amp; Wisdom',
];

function collectionMarkup(item, index) {
  const copy = `<div class="store-copy-column"><div class="store-copy-space store-space-30" aria-hidden="true"></div><div class="store-collection-copy"><div><h6>${headings[index] || escapeHtml(item.title)}</h6><p class="store-collection-description">${escapeHtml(item.description)}</p><p><br></p>${index === 0 ? '<p><br></p>' : ''}<p class="store-collection-detail"><a href="/shop/?idx=${escapeHtml(item.productId)}"><u>view detail</u></a></p></div></div><div class="store-copy-space store-space-50" aria-hidden="true"></div></div>`;
  const image = `<div class="store-image-column"><div class="store-collection-image"><img src="${escapeHtml(item.image)}" alt="" loading="lazy" width="640" height="640"></div></div>`;
  return `<section class="store-collection-section ${index % 2 === 0 ? 'store-image-right' : 'store-image-left'}"><div class="store-inside"><div class="store-space-60" aria-hidden="true"></div><div class="store-outer-row"><div class="store-edge-space store-space-30" aria-hidden="true"></div><div class="store-collection-shell"><hr class="store-collection-line"><div class="store-collection-row">${index % 2 === 0 ? copy + image : image + copy}</div><hr class="store-collection-line"></div><div class="store-edge-space store-space-30" aria-hidden="true"></div></div><div class="store-space-30" aria-hidden="true"></div></div></section>`;
}

const arrow = '<svg class="store-carousel-arrow" viewBox="0 0 27 27" fill="none" aria-hidden="true"><path d="M10.125 6.75L16.875 13.5L10.125 20.25" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.03"/></svg>';

export function renderStore(data) {
  const cards = data.carousel.map((image, index) => `<div class="store-carousel-link"><article class="store-carousel-card"><div class="store-carousel-image"><img src="${escapeHtml(image)}" alt="" width="600" height="804" draggable="false"${index < 2 ? ' fetchpriority="high"' : ''}></div>${index > 3 ? '<div class="store-carousel-shade"></div>' : ''}</article></div>`).join('');
  return `<main id="main" class="store-page" tabindex="-1"><div class="store-desktop-space" aria-hidden="true"></div><section class="store-carousel-section"><div class="store-inside"><div class="store-carousel" data-store-carousel data-center-scale="on" data-hover-scale="on" data-card-width="342" data-card-ratio="1.34" data-gap="30" data-autoplay="true" data-autoplay-speed="3000" aria-label="이미지 슬라이드" tabindex="0"><div class="store-carousel-viewport"><div class="store-carousel-track">${cards}</div></div><button class="store-carousel-nav store-carousel-prev" type="button" aria-label="이전">${arrow}</button><button class="store-carousel-nav store-carousel-next" type="button" aria-label="다음">${arrow}</button></div></div></section>${data.collections.map(collectionMarkup).join('')}<div class="store-end-space" aria-hidden="true"></div></main>`;
}
