const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[c]);

// The source uses a white ceramic-template interior, including its placeholder copy.
// These functions return only the page body; the shared shell owns metadata/header/footer.
export function renderAbout(data) {
  const blocks = data.about.blocks;
  return `<main id="main" class="about-page source-inner" tabindex="-1">
    <div class="about-heading">${blocks[0]}</div>
    <div class="about-intro">${blocks[1]}</div>
    <div class="artist-image-frame"><img class="artist-image" src="${escape(data.about.image)}" width="900" height="675" alt=""></div>
    <div class="about-heading about-philosophy">${blocks[2]}</div>
    <div class="about-quote">${blocks[3]}</div>
    <div class="about-separator" aria-hidden="true"><hr></div>
    <div class="about-heading about-exhibition">${blocks[4]}</div>
    <div class="about-exhibitions">${blocks[5]}</div>
    <div class="about-links"><a>Work &gt;</a><a>Store &gt;</a></div>
  </main>`;
}

const boardNames = { notice:'Notice', qna:'Q&A', 'q&a':'Q&A', exhibition:'Exhibition' };
const boardSubmenu = [['Notice','/notice/'], ['Q&A','/qna/'], ['Exhibition','/exhibition/'], ['Contact','/contact/']];

// Black Tie Light's original U+F077 (inbox) outline, kept inline to avoid a font request.
const inbox = `<svg viewBox="0 0 1152 1008" aria-hidden="true" focusable="false"><path transform="translate(0 1008) scale(1 -1)" d="M36 108h1080v360h-281l-108 -108h-302l-108 108h-281v-360zM821 504h291l-198 396h-676l-198 -396h291l108 -108h274zM1152 504v-432h-1152v432l216 432h720z"/></svg>`;

export function renderBoard(kind = 'Notice') {
  const title = boardNames[String(kind).toLowerCase()] || 'Notice';
  const slug = title === 'Q&A' ? 'qna' : title.toLowerCase();
  const submenu = title === 'Exhibition' ? `<nav class="board-submenu" aria-label="Contact 하위 메뉴"><ul>${boardSubmenu.map(([label,path]) => `<li${label === title ? ' class="active"' : ''}><a href="${path}"${label === title ? ' aria-current="page"' : ''}>- ${escape(label)}</a></li>`).join('')}</ul></nav>` : '';
  return `<main id="main" class="board-page source-inner board-${slug}" tabindex="-1">
    <div class="inner-heading"><h1>${escape(title)}</h1></div>${submenu}
    <div class="board-empty"><div class="board-empty-content"><p class="board-symbol">${inbox}</p><p class="board-empty-message">게시물이 없습니다.</p></div><div class="board-write-wrap"><a href="/${slug}/?bmode=write" class="button board-write" data-service="login">글쓰기</a></div></div>
  </main>`;
}

export function renderWork(data, year = '2019.2') {
  const items = data.gallery || [];
  return `<main id="main" class="archive-page source-inner" tabindex="-1">
    <nav class="archive-nav" aria-label="작업 연도"><a href="/work-201902/"${year === '2019.2' ? ' aria-current="page"' : ''}>- 2019.2</a><a href="/work-201802/"${year === '2018.2' ? ' aria-current="page"' : ''}>- 2018.2</a></nav>
    <div class="archive-grid" data-gallery>${items.map((item, i) => `<article class="archive-card"><button type="button" class="archive-image" data-gallery-index="${i}" data-gallery-src="${escape(item.fullImage)}" data-gallery-title="${escape(item.title)}" data-gallery-body="${escape(item.body)}" aria-label="${escape(item.title)} 크게 보기"><img src="${escape(item.image)}" alt="" loading="${i < 2 ? 'eager' : 'lazy'}"></button><div class="archive-caption"><h2>${escape(item.title)}</h2><p>${escape(item.body)}</p></div></article>`).join('')}</div>
  </main>`;
}
