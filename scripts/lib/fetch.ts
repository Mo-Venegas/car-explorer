// Downloads with an on-disk cache in cache/, so re-running a script only
// fetches what's missing or stale. Delete cache/ (or pass --refresh) to start fresh.
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';

const refresh = process.argv.includes('--refresh');
const DAY = 24 * 60 * 60 * 1000;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Polite gap between live requests to one service. */
let lastRequest = 0;
const GAP_MS = 250;

/**
 * Returns the body of `url`, from `cachePath` if it's younger than `maxAgeDays`.
 * Retries a few times on network errors and 429/5xx responses.
 */
export async function cachedText(url: string, cachePath: string, maxAgeDays = 30): Promise<string> {
  if (!refresh && existsSync(cachePath) && Date.now() - statSync(cachePath).mtimeMs < maxAgeDays * DAY) {
    return readFileSync(cachePath, 'utf8');
  }
  for (let attempt = 1; ; attempt++) {
    const wait = lastRequest + GAP_MS - Date.now();
    if (wait > 0) await sleep(wait);
    lastRequest = Date.now();
    try {
      const res = await fetch(url, { headers: { Accept: 'application/json, text/csv, */*' } });
      if (res.ok) {
        const body = await res.text();
        mkdirSync(dirname(cachePath), { recursive: true });
        writeFileSync(cachePath, body);
        return body;
      }
      // NHTSA answers 400 for a model/year it has no record of; that's an empty result, not a failure.
      if (res.status === 400 || res.status === 404) return '';
      if (attempt >= 4 || (res.status < 500 && res.status !== 429)) throw new Error(`${res.status} ${res.statusText} for ${url}`);
    } catch (e) {
      if (attempt >= 4) throw e;
    }
    await sleep(1000 * 2 ** attempt);
  }
}

export async function cachedJson<T>(url: string, cachePath: string, maxAgeDays = 30): Promise<T | null> {
  const text = await cachedText(url, cachePath, maxAgeDays);
  return text ? (JSON.parse(text) as T) : null;
}
