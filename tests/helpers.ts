import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import type { Page } from '@playwright/test';

export const builtUrl = pathToFileURL(resolve('dist/index.html')).href;

/**
 * v3 as the parity reference. v4 lists cars in catalog order (make, name,
 * first year) where v3 used a hand-picked order, so the reference copy is
 * sorted the same way before its first render. Nothing else changes.
 */
export function v3ReferenceUrl(): string {
  const html = readFileSync('releases/car_explorer_v3.html', 'utf8');
  const sort = `C.sort((a,b)=>{const k=c=>[c.b,c.n,+c.y.slice(0,4)];const A=k(a),B=k(b);for(let i=0;i<3;i++){if(A[i]<B[i])return -1;if(A[i]>B[i])return 1;}return 0;});`;
  const marker = 'render();\n</script>';
  if (!html.includes(marker)) throw new Error('v3 file changed: initial render() call not found');
  mkdirSync('test-results', { recursive: true });
  const out = resolve('test-results/v3-reference.html');
  writeFileSync(out, html.replace(marker, sort + marker));
  return pathToFileURL(out).href;
}

/** A 1×1 grey PNG. */
const PLACEHOLDER = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAAAAAA6fptVAAAACklEQVR4nGNoAAAAggCBd81ytgAAAABJRU5ErkJggg==', 'base64');

/**
 * No network, so both versions render identically and fast. Photos get a fixed
 * placeholder rather than failing: broken-image icons paint at unpredictable
 * moments and made screenshots flaky. Web fonts are blocked (system fallback).
 */
export async function offline(page: Page): Promise<void> {
  await page.route(/^https?:\/\//, (route) =>
    route.request().resourceType() === 'image' ? route.fulfill({ body: PLACEHOLDER, contentType: 'image/png' }) : route.abort(),
  );
}

/**
 * Waits until fonts are settled, every image has loaded or failed (photos are blocked
 * offline, and lazy ones start only when scrolled into view), and two frames have painted.
 */
export async function settle(page: Page): Promise<void> {
  await page.evaluate(async () => {
    const frames = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    await document.fonts.ready;
    await frames();
    const done = (img: HTMLImageElement) =>
      img.complete
        ? null
        : new Promise((r) => {
            img.addEventListener('load', r, { once: true });
            img.addEventListener('error', r, { once: true });
          });
    // A lazy image that's never scrolled into view never settles, so cap the wait.
    await Promise.race([Promise.all([...document.images].map(done)), new Promise((r) => setTimeout(r, 3000))]);
    await frames();
  });
}

/** Everything a user can see, with whitespace runs collapsed. */
export async function snapshot(page: Page) {
  // Let the browser paint first: focus leaves an element that just became hidden only on the next frame.
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  return page.evaluate(() => {
    const norm = (s: string) => s.replace(/\s+/g, ' ').trim();
    const dlg = document.getElementById('dlg') as HTMLDialogElement;
    return {
      page: norm(document.querySelector('.wrap')!.outerHTML),
      dialog: dlg.open ? norm(dlg.innerHTML) : '(closed)',
      layoutClass: document.getElementById('layout')!.className,
      focus: document.activeElement?.id ?? '',
    };
  });
}
