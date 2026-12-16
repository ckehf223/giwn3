import { test, expect } from '@playwright/test';

test('the GIWN logo keeps its size and position across page navigation', async ({ page }, info) => {
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  const logo = page.getByRole('link', { name: 'GIWN 홈', exact: true });
  const home = await logo.boundingBox();
  const imageSource = await logo.locator('img').getAttribute('src');
  const nav = page.locator(info.project.name === 'desktop' ? '.desktop-nav' : '.mobile-page-nav');
  await nav.getByRole('link', { name: 'Object', exact: true }).click();
  await expect(page.locator('.store-page')).toBeVisible();
  const object = await logo.boundingBox();
  expect(await logo.locator('img').getAttribute('src')).toBe(imageSource);
  for (const key of ['x', 'y', 'width', 'height']) expect(Math.abs(object[key] - home[key]), key).toBeLessThan(1);
  await logo.click();
  await expect(page.locator('.hero-panel').first()).toBeVisible();
  const returned = await logo.boundingBox();
  for (const key of ['x', 'y', 'width', 'height']) expect(Math.abs(returned[key] - home[key]), key).toBeLessThan(1);
  await page.goto('/store/');
  await expect(page.locator('.store-page')).toBeVisible();
  const direct = await logo.boundingBox();
  for (const key of ['x', 'y', 'width', 'height']) expect(Math.abs(direct[key] - home[key]), key).toBeLessThan(1);
});

test('footer legal links open complete local documents and retain navigation and refresh', async ({ page }, info) => {
  const escapedRequests = [];
  page.on('request', (request) => {
    if (new URL(request.url()).hostname.endsWith('imweb.me')) escapedRequests.push(request.url());
  });
  await page.goto('/store/');
  const footer = page.locator('.site-footer');
  const terms = footer.getByRole('link', { name: info.project.name === 'desktop' ? '이용약관' : 'Terms of Use', exact: true });
  await expect(terms).toHaveAttribute('href', '/terms/');
  await terms.click();
  await expect(page.getByRole('heading', { name: '이용약관', exact: true })).toBeVisible();
  await expect(page).toHaveURL(/\/terms\/$/);
  await expect(page).toHaveTitle('이용약관 — GIWN');
  await expect(page.locator('.legal-content')).toContainText('제16조 면책');
  const privacy = footer.getByRole('link', { name: info.project.name === 'desktop' ? '개인정보처리방침' : 'Privacy', exact: true });
  await expect(privacy).toHaveAttribute('href', '/privacy/');
  await privacy.click();
  await expect(page.getByRole('heading', { name: '개인정보처리방침', exact: true })).toBeVisible();
  await expect(page.locator('.legal-content')).toContainText('제13조(개인정보 처리방침 시행 및 변경)');
  await expect(page.locator('.legal-content')).toContainText('제4조(개인정보처리의 위탁)');
  await page.reload();
  await expect(page.locator('.legal-content')).toContainText('제10조(개인정보 보호책임자)');
  await expect(footer).not.toContainText(/호스팅 제공자|Hosting by Imweb/);
  await expect(footer.locator('a[href*="imweb"]')).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1)).toBe(true);
  await page.goBack();
  await expect(page.getByRole('heading', { name: '이용약관', exact: true })).toBeVisible();
  for (const [query, title] of [['policy', '이용약관'], ['privacy', '개인정보처리방침']]) {
    await page.goto('/?mode=' + query);
    await expect(page.getByRole('heading', { name: title, exact: true })).toBeVisible();
  }
  expect(escapedRequests).toEqual([]);
});
