// v4 must look and behave exactly like v3: same clicks, same page.
import { writeFileSync } from 'node:fs';
import { test, expect, type Page } from '@playwright/test';
import { builtUrl, offline, settle, snapshot, v3ReferenceUrl } from './helpers.ts';

const VIEWS = ['roles', 'gallery', 'speed', 'map', 'compare', 'table', 'upkeep'];
const v3Url = v3ReferenceUrl();

type Steps = (page: Page) => Promise<void>;

const check = (page: Page, group: string, value: string) => page.check(`input[data-g="${group}"][value="${value}"]`);

const scenarios: Record<string, Steps> = {
  'first load': async () => {},
  ...Object.fromEntries(VIEWS.map((v): [string, Steps] => [`view ${v}`, (p) => p.click(`[data-view="${v}"]`)])),
  'multi-select drive, then gallery, then remove a pill': async (p) => {
    await check(p, 'drive', 'RWD');
    await check(p, 'drive', 'AWD');
    await p.click('[data-view="gallery"]');
    await p.click('.pill[data-rm="drive:RWD"]');
  },
  'filters across groups, then clear all': async (p) => {
    await check(p, 'tier', 'c');
    await check(p, 'origin', 'US');
    await check(p, 'seat', 'Big');
    await p.selectOption('#sort', 'hp');
    await p.click('.clear[data-rm="all"]');
  },
  'zero-count options stay clickable': async (p) => {
    await check(p, 'origin', 'Korea');
    await check(p, 'cp', 'Other');
    await check(p, 'body', 'Liftback');
  },
  'search keeps focus': async (p) => {
    await p.fill('#q', 'accord');
    await p.click('[data-view="table"]');
  },
  'search with no results, every view': async (p) => {
    await p.fill('#q', 'zzz');
    for (const v of ['gallery', 'speed', 'map', 'table', 'upkeep', 'roles']) await p.click(`[data-view="${v}"]`);
  },
  'price range nudges and 0-60 cutoff': async (p) => {
    await p.selectOption('#pmin', '10');
    await p.selectOption('#pmax', '16');
    await p.selectOption('#pmin', '16');
    await p.selectOption('#zmax', '6');
    await p.click('[data-view="speed"]');
  },
  'every sort on roles and gallery': async (p) => {
    for (const s of ['z', 'p', 'hp', 'm', 't']) await p.selectOption('#sort', s);
    await p.click('[data-view="gallery"]');
    await p.selectOption('#sort', 'p');
  },
  'table column sorts': async (p) => {
    await p.click('[data-view="table"]');
    await p.click('[data-sort="p"]');
    await p.click('[data-sort="p"]');
    await p.click('[data-sort="n"]');
    await p.click('[data-sort="t"]');
  },
  'compare picks': async (p) => {
    await p.click('[data-view="compare"]');
    await p.selectOption('select[data-cmp="0"]', 'g8');
    await p.selectOption('select[data-cmp="2"]', 'optima');
  },
  'detail card from a row': async (p) => {
    await p.click('.row[data-id="regalsb"]');
  },
  'detail card closes': async (p) => {
    await p.click('.row[data-id="m6v6"]');
    await p.click('[data-close]');
  },
  'map dot opens with the keyboard': async (p) => {
    await p.click('[data-view="map"]');
    await p.focus('circle[data-id="g8"]');
    await p.keyboard.press('Enter');
  },
  'roles with one job picked': async (p) => {
    await check(p, 'job', 'F');
    await check(p, 'job', 'A');
  },
};

for (const [name, steps] of Object.entries(scenarios)) {
  test(`same as v3: ${name}`, async ({ browser }) => {
    const results = [];
    for (const url of [v3Url, builtUrl]) {
      const ctx = await browser.newContext();
      const page = await ctx.newPage();
      await offline(page);
      await page.goto(url);
      await steps(page);
      results.push(await snapshot(page));
      await ctx.close();
    }
    expect(results[1]).toEqual(results[0]);
  });
}

for (const [label, size] of [['desktop', { width: 1280, height: 900 }], ['phone', { width: 390, height: 844 }]] as const) {
  test(`screenshots match v3 on ${label}`, async ({ browser }, testInfo) => {
    const shots: Buffer[][] = [[], []];
    for (const [i, url] of [v3Url, builtUrl].entries()) {
      const ctx = await browser.newContext({ viewport: size });
      const page = await ctx.newPage();
      await offline(page);
      await page.goto(url);
      // Size the window to the whole page instead of using fullPage capture, which resizes
      // mid-shot and races the sticky filter panel (its height depends on the window height).
      // The mouse is parked off the page so no hover state ends up in a screenshot.
      const shoot = async () => {
        await page.mouse.move(0, 0);
        for (let pass = 0; pass < 2; pass++) {
          const height = await page.evaluate(() => document.documentElement.scrollHeight);
          await page.setViewportSize({ width: size.width, height: Math.min(height, 12000) });
          await settle(page);
        }
        // Photos are hotlinked, not part of the app, and decode at unpredictable moments:
        // hide them (their boxes keep their size) so only the app's own rendering is compared.
        shots[i]!.push(await page.screenshot({ animations: 'disabled', style: 'img { visibility: hidden !important; }' }));
        await page.setViewportSize(size);
      };
      for (const v of VIEWS) {
        await page.click(`[data-view="${v}"]`);
        await shoot();
      }
      if (label === 'phone') {
        await page.click('[data-view="roles"]');
        await page.click('#ftoggle');
        await shoot();
      }
      await ctx.close();
    }
    for (let k = 0; k < shots[0]!.length; k++) {
      const name = VIEWS[k] ?? 'filter-drawer';
      const same = shots[1]![k]!.equals(shots[0]![k]!);
      if (!same) {
        // Keep both images so a failure can be looked at, not just reported.
        writeFileSync(testInfo.outputPath(`${label}-${name}-v3.png`), shots[0]![k]!);
        writeFileSync(testInfo.outputPath(`${label}-${name}-v4.png`), shots[1]![k]!);
      }
      expect(same, `screenshot of ${name} differs (both saved in test-results/)`).toBe(true);
    }
  });
}

test('phone filter drawer opens and closes like v3', async ({ browser }) => {
  const results = [];
  for (const url of [v3Url, builtUrl]) {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const page = await ctx.newPage();
    await offline(page);
    await page.goto(url);
    await page.click('#ftoggle');
    const opened = await snapshot(page);
    await check(page, 'drive', 'AWD');
    await page.click('#fdone');
    results.push([opened, await snapshot(page)]);
    await ctx.close();
  }
  expect(results[1]).toEqual(results[0]);
});
