// The source's desktop and mobile text are intentionally separate: its line breaks,
// spacer paragraphs, font sizes, and alignment are part of the home composition.
const desktopCopy = [
  "<h1 style=\"text-align:left; line-height:1.8;\">Know Your Energy —<br>Wear Your Balance —</h1><p><br></p><h1 style=\"text-align:right; line-height:1.8;\">— Become Your Own</h1><p><br><br><br><br></p><p style=\"text-align:center;\"><a class=\"home-hero-button\" href=\"/store/\">Meet Your — GIWN</a></p><p><br><br><br></p>",
  "<h2 style=\"line-height: 1.15;\"><strong><span style=\"font-size: 30px;\">기운</span></strong><span style=\"font-size: 30px;\">을 읽고, <strong>균형</strong>을 입어</span><br><span style=\"font-size: 30px;\">오늘의 <strong>'오브제'</strong>가 되다.</span></h2><p><span style=\"color: rgb(236, 236, 236);\"><br></span></p><p style=\"color: rgba(255, 255, 255, 0.7); line-height: 1.5;\"><span style=\"font-size: 13px; color: rgb(206, 206, 206);\">수천 년 흘러온, 인간 고유의 데이터.<br>네 개의 숫자는 곧 나를 표현합니다.&#160;</span></p><p style=\"color: rgba(255, 255, 255, 0.7); line-height: 1.5;\"><span style=\"font-size: 13px; color: rgb(206, 206, 206);\">나고, 타고, 쌓이고, 맺히고, 스며들어, 다시 납니다.<br>오행의 균형으로 나를 읽는 언어, 기운(氣運).</span></p><p style=\"color: rgba(255, 255, 255, 0.7); line-height: 1.5;\"><span style=\"font-size: 13px; color: rgb(206, 206, 206);\">기운은 그 언어를 하나의 오브제로 옮깁니다.<br>넘치는 쪽과 비어 있는 쪽을 읽고, 필요한 균형을 손목 위에 둡니다.</span><span style=\"font-size: 16px; color: rgb(206, 206, 206);\"><br><br></span><span style=\"font-size: 14px; color: rgb(206, 206, 206);\">매일 곁에 머무는, 단 하나의 오브제.</span></p><p style=\"color:rgba(255,255,255,0.7);\"><br></p><p><a class=\"home-hero-button\" href=\"/artist/\">&#160;Balance — GIWN&#160;</a></p><p><br><br><br><br><br></p>",
  "<h6 style=\"text-align:center;\"><br></h6><h6 style=\"text-align:center;\"><br></h6><h6 style=\"text-align:center;\"><br></h6><h6 style=\"text-align:center;\"><br></h6><h6 style=\"text-align:center;\"><br></h6><h6 style=\"text-align:center;\"><br></h6><h6 style=\"text-align:center;\"><br></h6><h6 style=\"text-align:center;\"><br></h6><p><br></p><p><br></p><p><br></p><h6 style=\"text-align:center;\"><br></h6><h6 style=\"text-align:center;\"><br></h6><h6 style=\"text-align:center;\"><br></h6><h6 style=\"text-align:center;\"><br></h6><h6 style=\"text-align:center;\">Wear Your Balance<br><em><s>your element&#160;</s></em></h6><p style=\"text-align: center;\"><br></p><p style=\"text-align:center;\"><br></p><p style=\"text-align:center;\"><br></p><p style=\"text-align:center;\"><br></p><p style=\"text-align:center;\"><br></p><p><br></p>"
];

const mobileCopy = [
  "<h5 style=\"text-align: left; line-height: 2;\">&#160; &#160;<span style=\"font-size: 18px;\">&#160;</span></h5><h5 style=\"text-align: left; line-height: 2;\"><br></h5><h5 style=\"text-align: left; line-height: 2;\"><br></h5><h5 style=\"text-align: left; line-height: 2;\"><br></h5><h5 style=\"text-align: left; line-height: 2;\"><span style=\"font-size: 18px;\">&#160; &#160;&#160;</span><span style=\"font-size: 26px;\">Know Your Energy —<br></span></h5><h5 style=\"text-align: left; line-height: 2;\"><span style=\"font-size: 26px;\">&#160; &#160;Wear Your Balance —</span></h5><p><span style=\"font-size: 26px;\"><br></span></p><h5 style=\"text-align:right; line-height:1.8;\"><span style=\"font-size: 26px;\">— Become Your Own &#160;&#160;</span><span style=\"font-size: 30px;\">&#160;</span></h5><p><br></p><p style=\"text-align:center;\"><a class=\"home-hero-button\" href=\"/store/\"><span style=\"font-size: 11px;\">Meet Your — GIWN</span></a></p>",
  "<p><br></p><h2 style=\"line-height: 1.15;\"><br></h2><h2 style=\"line-height: 1.15;\"><strong><span style=\"font-size: 24px;\">기운</span></strong><span style=\"font-size: 24px;\">을 읽고, <strong>균형</strong>을 입어<br>오늘의 <strong>'오브제'</strong>가 되다.</span></h2><p><span style=\"color: rgb(236, 236, 236);\"><br></span></p><p style=\"color: rgba(255, 255, 255, 0.7); line-height: 1.5;\"><span style=\"font-size: 12px; color: rgb(240, 240, 240);\">수천 년 흘러온, 인간 고유의 데이터.<br>네 개의 숫자는 곧 나를 표현합니다.&#160;</span></p><p style=\"color: rgba(255, 255, 255, 0.7); line-height: 1.5;\"><span style=\"color: rgb(240, 240, 240);\"><span style=\"font-size: 12px;\">나고, 타고, 쌓이고, 맺히고, 스며들어, 다시 납니다.<br>오행의 균형으로 나를 읽는 언어, 기운(氣運).</span></span></p><p style=\"color: rgba(255, 255, 255, 0.7); line-height: 1.5;\"><span style=\"color: rgb(240, 240, 240);\"><span style=\"font-size: 12px;\">기운은 그 언어를 하나의 오브제로 옮깁니다.<br>넘치는 쪽과 비어 있는 쪽을 읽고, 필요한 균형을 손목 위에 둡니다.<br></span><span style=\"font-size: 16px;\"><br></span></span><span style=\"font-size: 14px; color: rgb(240, 240, 240);\">매일 곁에 머무는, 단 하나의 오브제.</span></p><p><br></p><p><a class=\"home-hero-button\" href=\"/artist/\"><span style=\"font-size: 12px;\">Balance — GIWN</span></a></p>",
  "<h6 style=\"text-align:center;\"><span style=\"font-size: 10px;\">Wear Your Balance<br></span><em><s><span style=\"font-size: 10px;\">your element</span></s></em></h6>"
];

const panels = [
  { id: 'energy', label: 'Know Your Energy' },
  { id: 'balance', label: '기운을 읽고, 균형을 입다' },
  { id: 'element', label: 'Wear Your Balance' },
];

const escapeAttribute = value => String(value)
  .replaceAll('&', '&amp;').replaceAll('"', '&quot;')
  .replaceAll('<', '&lt;').replaceAll('>', '&gt;');

export function renderHome(data) {
  return `<main id="main" class="home-panels" tabindex="-1">
    ${panels.map((panel, index) => `<section class="hero-panel home-panel-${index + 1}" id="${panel.id}" aria-label="${panel.label}">
      <picture class="home-hero-picture"><source media="(max-width: 991px)" srcset="${escapeAttribute(data.home.mobile[index].image)}"><img class="hero-background" src="${escapeAttribute(data.home.desktop[index].image)}" alt="" ${index === 0 ? 'fetchpriority="high"' : 'loading="lazy"'}></picture>
      <div class="home-source-content home-desktop-content"><div class="home-source-text"><div class="home-source-copy">${desktopCopy[index]}</div></div></div>
      <div class="home-source-content home-mobile-content"><div class="home-source-text"><div class="home-source-copy">${mobileCopy[index]}</div></div></div>
    </section>`).join('\n')}
  </main>
  <nav class="panel-nav" aria-label="메인 화면 선택">${panels.map((panel, index) => `<a href="#${panel.id}" aria-label="${['첫 번째', '두 번째', '세 번째'][index]} 화면"${index === 0 ? ' aria-current="true"' : ''}></a>`).join('')}</nav>`;
}
