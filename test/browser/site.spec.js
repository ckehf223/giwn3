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
  for (const [name, path] of [
    ['About', '/artist/'],
    ['Shop', '/store/'],
    ['Balance', '/23/'],
    ['Package', '/27/'],
    ['Review', '/26/'],
    ['Contact', '/contact/'],
  ]) {
    const link = nav.getByRole('link', { name, exact: true }).first();
    await expect(link).toBeVisible();
    await link.click();
    await expect(page).toHaveURL(new RegExp(path + '$'));
    await expect(page.locator('#main:not(.loading-message)')).toBeAttached();
    await expect(link).toHaveAttribute('aria-current', 'page');
    expect(await page.evaluate(() => window.navigationMarker)).toBe('same-document');
  }
  await page
    .locator(info.project.name === 'desktop' ? '.desktop-nav .subnav' : '.mobile-section-nav')
    .getByRole('link', { name: 'Notice', exact: true })
    .click();
  await expect(page.getByRole('heading', { name: 'Notice', exact: true })).toBeVisible();
  await expect(nav.getByRole('link', { name: 'Contact', exact: true }).first()).toHaveAttribute(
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
      expect(card.x + card.width / 2).toBeCloseTo(page.viewportSize().width / 2, 0);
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
    if (['/', '/store/', '/contact/'].includes(path))
      await page.screenshot({
        path: `.cache/ui/${info.project.name}/${path === '/' ? 'home' : path.split('/')[1]}.png`,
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

test('contact preview and account views remain usable without sending data', async ({
  page,
}, info) => {
  const posts = [];
  page.on('request', (request) => {
    if (request.method() === 'POST') posts.push(request.url());
  });
  await page.goto('/contact/');
  await page.getByLabel('Name', { exact: true }).fill('테스트');
  await page.getByLabel('E-mail', { exact: true }).fill('preview');
  await page.locator('.contact-form').getByRole('button', { name: 'Contact', exact: true }).click();
  await expect(page.getByRole('status')).toContainText('문의 전송 기능을 준비 중입니다.');
  await page
    .getByRole('button', {
      name: info.project.name === 'desktop' ? 'Login' : '로그인',
      exact: true,
    })
    .click();
  await page.getByRole('button', { name: '회원가입', exact: true }).click();
  await expect(page.getByRole('dialog')).toContainText('약관동의');
  await page
    .getByLabel('이용약관, 개인정보 수집 및 이용에 모두 동의합니다.', { exact: true })
    .check();
  await page.getByRole('button', { name: '다음', exact: true }).click();
  await expect(page.getByRole('dialog')).toContainText('회원가입');
  await page.keyboard.press('Escape');
  expect(posts).toEqual([]);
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
  await page
    .locator(info.project.name === 'desktop' ? '.desktop-nav' : '.mobile-page-nav')
    .getByRole('link', { name: 'About', exact: true })
    .click();
  await expect(page.locator('.about-page')).toBeVisible();
  await page.goBack();
  await expect(page.locator('.store-page')).toBeVisible();
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(1400);
});

test('direct URLs, legacy redirect, missing page and HTTP image cache', async ({
  page,
  request,
}) => {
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
