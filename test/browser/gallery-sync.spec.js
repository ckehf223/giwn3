import { test, expect } from '@playwright/test';
import data from '../../src/site-data.json' with { type: 'json' };

async function openGallery(page, index = 0) {
  await page.goto('/work-201902/');
  await page.locator('.archive-image').nth(index).click();
  await expect.poll(() => page.locator('.source-gallery-image').first().evaluate((image) => image.complete && image.naturalWidth > 0)).toBe(true);
}
async function expectSlide(page, index) {
  await expect(page.locator('.source-gallery-counter')).toHaveText(`${index + 1} / ${data.gallery.length}`);
  await expect(page.locator('.source-gallery-caption h2')).toHaveText(data.gallery[index].title);
  const image = page.locator('.source-gallery-image.is-current');
  await expect(image).toHaveCount(1);
  await expect(image).toHaveAttribute('data-gallery-index', String(index + 1));
  await expect(image).toHaveAttribute('alt', data.gallery[index].title);
  expect(await image.evaluate((element) => element.complete && element.naturalWidth > 0)).toBe(true);
}

test('loading keeps the photo, caption and counter together and discards a late response', async ({ page }) => {
  let release;
  let received;
  const gate = new Promise((resolve) => { release = resolve; });
  const requestReady = new Promise((resolve) => { received = resolve; });
  await page.route('**/media/archive-full-02-*', async (route) => {
    try {
      const response = await route.fetch();
      received();
      await gate;
      await route.fulfill({ response });
    } catch { /* The superseded image request can be canceled. */ }
  });
  try {
    await openGallery(page);
    await page.getByRole('button', { name: '다음 작품' }).click();
    await requestReady;
    await expect(page.locator('.source-gallery-counter')).toHaveText('1 / 20');
    await expect(page.locator('.source-gallery-caption h2')).toHaveText(data.gallery[0].title);
    await expect(page.getByRole('status').filter({ hasText: '사진을 불러오는 중입니다.' })).toBeVisible();
    await page.getByRole('button', { name: '다음 작품' }).click();
    await expectSlide(page, 2);
    release();
    // Let the earlier response and image decoding finish after the current slide.
    await page.waitForTimeout(200);
    await expectSlide(page, 2);
    await expect(page.locator('.source-gallery-message')).toHaveCount(0);
  } finally {
    release();
  }
});

test('opening a chosen photo, rapid keyboard navigation, wrapping and reopening stay aligned', async ({ page }) => {
  await openGallery(page, 6);
  await expectSlide(page, 6);
  for (let i = 0; i < 4; i++) await page.keyboard.press('ArrowRight');
  await expectSlide(page, 10);
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await page.locator('.archive-image').first().click();
  await expectSlide(page, 0);
  await page.getByRole('button', { name: '이전 작품' }).click();
  await expectSlide(page, 19);
  await page.getByRole('button', { name: '다음 작품' }).click();
  await expectSlide(page, 0);
});

test('a swipe advances once without zoom and canceled gestures do not advance', async ({ page }) => {
  await openGallery(page);
  await expectSlide(page, 0);
  const image = page.locator('.source-gallery-image.is-current');
  const pointer = { pointerId: 7, pointerType: 'touch', isPrimary: true, button: 0, clientY: 200 };
  await image.dispatchEvent('pointerdown', { ...pointer, clientX: 220 });
  await image.dispatchEvent('pointerup', { ...pointer, clientX: 80 });
  await page.locator('.source-gallery-stage').dispatchEvent('click');
  await expectSlide(page, 1);
  await expect(page.getByRole('dialog')).not.toHaveClass(/is-zoomed/);
  await image.dispatchEvent('pointerdown', { ...pointer, clientX: 220 });
  await image.dispatchEvent('pointercancel', { ...pointer, clientX: 200 });
  await image.dispatchEvent('pointerup', { ...pointer, clientX: 80 });
  await expectSlide(page, 1);
  await image.click();
  await expect(page.getByRole('dialog')).toHaveClass(/is-zoomed/);
  await page.getByRole('button', { name: '다음 작품' }).click();
  await expectSlide(page, 2);
  await expect(page.getByRole('dialog')).not.toHaveClass(/is-zoomed/);
  expect(await page.locator('.source-gallery-stage').evaluate((element) => element.scrollTop + element.scrollLeft)).toBe(0);
});

test('an unavailable photo keeps the current selection and supports retry', async ({ page }) => {
  let unavailable = true;
  await page.route('**/media/archive-full-02-*', async (route) => {
    if (unavailable) await route.abort();
    else await route.continue();
  });
  await openGallery(page);
  await expectSlide(page, 0);
  await page.getByRole('button', { name: '다음 작품' }).click();
  await expect(page.getByText('사진을 불러오지 못했습니다.', { exact: true })).toBeVisible();
  await expectSlide(page, 0);
  unavailable = false;
  await page.getByRole('button', { name: '다시 시도', exact: true }).click();
  await expectSlide(page, 1);
  await expect(page.locator('.source-gallery-message')).toHaveCount(0);
});
