import { test, expect } from '@playwright/test';
import { mkdir } from 'node:fs/promises';

test('page navigation keeps the document and provides visible home access', async ({
  page,
}, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/');
  await expect(page.locator('.hero-panel')).toHaveCount(3);
  await page.evaluate(() => {
    window.navigationMarker = 'same-document';
  });
  const nav = page.locator(info.project.name === 'desktop' ? '.desktop-nav' : '.mobile-page-nav');
  await expect(page.locator('.site-header').getByRole('link', { name: /^(About|Contact|Shop)$/ })).toHaveCount(0);
  await expect(page.locator('.header-actions').getByRole('link', { name: '인스타그램 @giwn.object (새 창)' })).toHaveAttribute('href', 'https://www.instagram.com/giwn.object/');
  if (info.project.name === 'desktop')
    await expect(page.locator('.header-actions a[href="/apply/"]')).toHaveText('Apply');
  for (const [name, path] of [
    ['Object', '/store/'],
    ['Balance', '/23/'],
    ['Package', '/27/'],
    ['Review', '/26/'],
  ]) {
    const link = nav.getByRole('link', { name, exact: true }).first();
    await expect(link).toBeVisible();
    await link.click();
    await expect(page).toHaveURL(new RegExp(path + '$'));
    await expect(page.locator('#main:not(.loading-message)')).toBeAttached();
    await expect(link).toHaveAttribute('aria-current', 'page');
    expect(await page.evaluate(() => window.navigationMarker)).toBe('same-document');
  }
  await nav.getByRole('link', { name: 'Balance', exact: true }).click();
  await page
    .locator(info.project.name === 'desktop' ? '.desktop-nav .subnav' : '.mobile-section-nav')
    .getByRole('link', { name: '2019.2', exact: true })
    .click();
  await expect(page.locator('.archive-card')).toHaveCount(20);
  await expect(nav.getByRole('link', { name: 'Balance', exact: true })).toHaveAttribute(
    'aria-current',
    'page',
  );
  if (info.project.name === 'desktop')
    await expect(page.locator('.logo-inner img')).toHaveCSS('filter', 'brightness(0)');
  else await expect(nav.getByRole('link', { name: 'Home', exact: true })).toBeVisible();
  await page.getByRole('link', { name: 'GIWN 홈' }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.locator('.hero-panel').first()).toBeVisible();
  expect(errors).toEqual([]);
});

test('responsive pages, optimized images and no horizontal overflow', async ({ page }, info) => {
  const failures = [];
  page.on('response', (response) => {
    if (response.status() >= 400) failures.push(`${response.status()} ${response.url()}`);
  });
  for (const path of [
    '/',
    '/store/',
    '/artist/',
    '/contact/',
    '/apply/',
    '/notice/',
    '/qna/',
    '/exhibition/',
    '/work-201902/',
    '/shop/?idx=1',
    '/shop_cart/',
  ]) {
    await page.goto(path);
    await expect(page.locator('#main:not(.loading-message)')).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    if (path === '/store/') {
      await expect(page.locator('.store-carousel-card[data-center="on"]')).toHaveCSS(
        'width',
        /[1-9]\d{2}/,
      );
      const card = await page.locator('.store-carousel-card[data-center="on"]').boundingBox();
      const carousel = await page.locator('.store-carousel').boundingBox();
      expect(card.x + card.width / 2).toBeCloseTo(carousel.x + carousel.width / 2, 0);
    }
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    expect(overflow, path).toBeLessThanOrEqual(1);
    for (const image of await page.locator('#main img:visible').all()) {
      const bounds = await image.boundingBox();
      if (bounds && bounds.y < 900) {
        await expect(image).toHaveJSProperty('complete', true);
        expect(await image.evaluate((el) => el.naturalWidth), path).toBeGreaterThan(0);
        expect(await image.evaluate((el) => el.currentSrc), path).toContain('/media/');
      }
    }
    await mkdir(`.cache/ui/${info.project.name}`, { recursive: true });
    if (['/', '/store/', '/apply/'].includes(path))
      await page.screenshot({
        path: `.cache/ui/${info.project.name}/${path === '/' ? 'home' : path.split('/')[1]}.png`,
        fullPage: path === '/apply/',
      });
  }
  expect(failures).toEqual([]);
});

test('product options, cart totals and persistence survive SPA navigation', async ({
  page,
}, info) => {
  await page.goto('/shop/?idx=1');
  const mobile = info.project.name !== 'desktop';
  const cartButton = page
    .locator(mobile ? '.pf-mobile-actions' : '.pf-actions')
    .getByRole('button', { name: '장바구니', exact: true });
  if (mobile) await cartButton.click();
  await page.locator('#product-option').selectOption('M');
  await page.getByRole('button', { name: '수량 늘리기', exact: true }).click();
  await expect(page.locator('#product-subtotal')).toHaveText('300,000원');
  await cartButton.click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.getByRole('link', { name: '장바구니 이동' }).click();
  await expect(page.locator('.cart-total')).toContainText('300,000원');
  await page.reload();
  await expect(page.locator('.cart-total')).toContainText('300,000원');
  await page.getByRole('button', { name: 'Signature Vase 수량 줄이기' }).click();
  await expect(page.locator('.cart-total')).toContainText('150,000원');
  await page.getByRole('button', { name: '주문하기', exact: true }).click();
  await expect(page.getByRole('dialog')).toContainText('로그인');
  await page.getByRole('button', { name: '닫기', exact: true }).click();
  await page.getByRole('button', { name: 'Signature Vase 삭제' }).click();
  await expect(page.locator('.cart-empty')).toBeVisible();
});

test('gallery navigation, closing, and return to home', async ({ page }) => {
  await page.goto('/work-201902/');
  await expect(page.locator('.archive-card')).toHaveCount(20);
  await page.locator('.archive-image').first().click();
  await expect(page.locator('.source-gallery-counter')).toHaveText('1 / 20');
  await page.getByRole('button', { name: '다음 작품' }).click();
  await expect(page.locator('.source-gallery-counter')).toHaveText('2 / 20');
  await page.getByRole('button', { name: '확대', exact: true }).click();
  await expect(page.getByRole('button', { name: '축소', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await page.getByRole('link', { name: 'GIWN 홈' }).click();
  await expect(page.locator('.hero-panel').first()).toBeVisible();
});

test('application preview opens from the header without sending data', async ({ page }) => {
  const posts = [];
  page.on('request', (request) => {
    if (request.method() !== 'POST') return;
    // Cloudflare reports page timings on the custom domain, including SPA navigations.
    const url = new URL(request.url());
    if (url.origin === 'https://giwn.co.kr' && url.pathname === '/cdn-cgi/rum') {
      const payload = request.postData() || '';
      if (!/010-0000-0000|preview(@|%40)example\.com|테스트|신청서 화면 확인|추가 항목 확인/.test(payload)) return;
    }
    posts.push(request.url());
  });
  await page.goto('/');
  await page.locator('.header-actions').getByRole('link', { name: 'Apply 신청서', exact: true }).click();
  await expect(page).toHaveURL(/\/apply\/$/);
  await expect(page).toHaveTitle('신청서 — GIWN');
  await expect(page.getByRole('heading', { name: '신청서', exact: true })).toBeVisible();
  await page.getByLabel('이름 (필수)', { exact: true }).fill('테스트');
  await page.getByLabel('연락처 (필수)', { exact: true }).fill('010-0000-0000');
  await page.getByLabel('이메일 (선택)', { exact: true }).fill('preview@example.com');
  await page.getByLabel('신청 분야 (필수)', { exact: true }).selectOption('object');
  await page.getByLabel('신청 내용 (필수)', { exact: true }).fill('신청서 화면 확인');
  await page.getByLabel('추가 요청사항 (선택)', { exact: true }).fill('추가 항목 확인');
  await expect(page.getByRole('button', { name: '신청하기 · 준비 중' })).toBeDisabled();
  await expect(page.locator('#application-status')).toContainText('현재 신청 접수를 준비 중입니다.');
  await page.goto('/contact/');
  await expect(page).toHaveURL(/\/apply\/$/);
  await expect(page.locator('.application-page')).toBeVisible();
  expect(posts).toEqual([]);
});

test('mobile hero images begin below the navigation on entry and panel links', async ({ page }, info) => {
  test.skip(info.project.name === 'desktop', 'Mobile header layout');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('body')).toHaveClass(/home-page/);
  const header = page.locator('.site-header');
  const firstImage = page.locator('.hero-background').first();
  const headerBounds = await header.boundingBox();
  const imageBounds = await firstImage.boundingBox();
  expect(imageBounds.y).toBeGreaterThanOrEqual(headerBounds.y + headerBounds.height);
  expect(imageBounds.y + imageBounds.height).toBeCloseTo(page.viewportSize().height, 0);
  for (const [name, id] of [['두 번째 화면', 'balance'], ['세 번째 화면', 'element']]) {
    await page.locator(`.panel-nav a[href="#${id}"]`).click();
    await expect.poll(async () => {
      const bounds = await page.locator(`#${id} .hero-background`).boundingBox();
      return bounds.y;
    }, name).toBeCloseTo(headerBounds.height, 0);
  }
  await page.locator('.header-actions').getByRole('link', { name: 'Apply 신청서', exact: true }).click();
  await expect(page.locator('.application-page')).toBeVisible();
  await page.getByRole('link', { name: 'GIWN 홈' }).click();
  await expect.poll(async () => (await firstImage.boundingBox()).y).toBeCloseTo(headerBounds.height, 0);
});

test('carousel loops and browser back restores the previous page', async ({ page }, info) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/store/');
  const carousel = page.locator('.store-carousel');
  await expect(carousel).toBeVisible();
  const firstImage = await page
    .locator('.store-carousel-card[data-center="on"] img')
    .getAttribute('src');
  for (let i = 0; i < 6; i++) {
    await carousel.press('ArrowRight');
    await page.waitForTimeout(720);
  }
  await expect(page.locator('.store-carousel-card[data-center="on"] img')).toHaveAttribute(
    'src',
    firstImage,
  );
  await expect(page.locator('.store-carousel-track')).not.toHaveAttribute('data-transition', 'off');
  await page.evaluate(() => scrollTo(0, 1500));
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(1400);
  const packageLink = page
    .locator(info.project.name === 'desktop' ? '.desktop-nav' : '.mobile-page-nav')
    .getByRole('link', { name: 'Package', exact: true });
  // Locator clicks can scroll the sticky header into view, changing the position under test.
  await expect(packageLink).toBeInViewport();
  const box = await packageLink.boundingBox();
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await expect(page).toHaveURL(/\/27\/$/);
  await expect(page.locator('main[aria-label="Package"]')).toBeAttached();
  await page.goBack();
  await expect(page.locator('.store-page')).toBeVisible();
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(1400);
});

test('direct URLs, legacy redirect, missing page and HTTP image cache', async ({
  page,
  request,
}) => {
  await page.goto('/artist/');
  await expect(page).toHaveURL('/');
  await expect(page.locator('.hero-panel').first()).toBeVisible();
  await expect(page.locator('a[href="/artist/"]')).toHaveCount(0);
  // React can also navigate these paths, so verify the HTTP redirects first.
  for (const [from, to] of [
    ['/21', '/notice/'],
    ['/shop_view/?idx=5', '/shop/?idx=5'],
  ]) {
    const response = await request.get(from, { maxRedirects: 0 });
    expect(response.status(), from).toBe(301);
    expect(new URL(response.headers().location, response.url()).href, from).toBe(
      new URL(to, response.url()).href,
    );
  }
  await page.goto('/21');
  await expect(page.getByRole('heading', { name: 'Notice', exact: true })).toBeVisible();
  await page.goto('/shop_view/?idx=5');
  await expect(page.locator('.pf-header h1')).toContainText('Bottle - 2 type');
  await page.reload();
  await expect(page.locator('.pf-header h1')).toContainText('Bottle - 2 type');
  const image = await page.locator('#product-main-image').evaluate((el) => el.currentSrc);
  expect((await request.get(image)).headers()['cache-control']).toContain('immutable');
  expect((await request.get('/index.html')).headers()['cache-control']).toContain(
    'must-revalidate',
  );
  await page.goto('/does-not-exist/');
  await expect(page.getByRole('heading', { name: 'Page not found.' })).toBeVisible();
  await page.getByRole('link', { name: '홈으로 돌아가기' }).click();
  await expect(page.locator('.hero-panel').first()).toBeVisible();
});
