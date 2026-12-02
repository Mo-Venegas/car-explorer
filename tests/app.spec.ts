// Behaviour that's new in v4 (or that v3 got wrong).
import { test, expect } from '@playwright/test';
import { builtUrl, offline } from './helpers.ts';

test.beforeEach(async ({ page }) => {
  await offline(page);
});

test('no console errors on any view', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error' && !m.text().includes('net::ERR_FAILED')) errors.push(m.text());
  });
  await page.goto(builtUrl);
  for (const v of ['roles', 'gallery', 'speed', 'map', 'compare', 'upkeep', 'table']) await page.click(`[data-view="${v}"]`);
  await page.click('.lnk[data-id="cts"]');
  await expect(page.locator('#dlg')).toBeVisible();
  expect(errors).toEqual([]);
});

test('filters are remembered after a reload', async ({ page }) => {
  await page.goto(builtUrl);
  await page.check('input[data-g="drive"][value="RWD"]');
  await page.click('[data-view="table"]');
  await page.reload();
  await expect(page.locator('input[data-g="drive"][value="RWD"]')).toBeChecked();
  await expect(page.locator('[data-view="table"]')).toHaveAttribute('aria-selected', 'true');
});

test('stale or broken saved state is cleaned up instead of breaking the app', async ({ page }) => {
  await page.goto(builtUrl);
  await page.evaluate(() =>
    localStorage.setItem(
      'carExplorer',
      JSON.stringify({
        view: 'no-such-view',
        sort: 'toString',
        pmin: 50,
        pmax: 8,
        zmax: 3,
        q: 42,
        sel: { drive: ['XWD', 'RWD', 'RWD'], made_up: ['x'], tier: 'not-a-list' },
      }),
    ),
  );
  await page.reload();
  await expect(page.locator('[data-view="roles"]')).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('.pill')).toHaveText(['Drive: Rear-wheel']);
  await expect(page.locator('#sort')).toHaveValue('t');
  await expect(page.locator('#pmin')).toHaveValue('0');
  await expect(page.locator('#zmax')).toHaveValue('9');
});

test('state saved by v3 still loads', async ({ page }) => {
  await page.goto(builtUrl);
  await page.evaluate(() =>
    localStorage.setItem(
      'carExplorer',
      JSON.stringify({ view: 'gallery', sel: { job: ['F'], tier: [], drive: [], body: [], seat: [], cp: [], origin: [] }, pmin: 0, pmax: 30, zmax: 6, q: '', sort: 'z' }),
    ),
  );
  await page.reload();
  await expect(page.locator('[data-view="gallery"]')).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('input[data-g="job"][value="F"]')).toBeChecked();
  await expect(page.locator('#sort')).toHaveValue('z');
});

test('works when storage is blocked', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked'); } });
  });
  await page.goto(builtUrl);
  await page.check('input[data-g="drive"][value="AWD"]');
  await expect(page.locator('#count')).toContainText('of 33 cars match');
});
