export type Pair = readonly [number, number];

export const esc = (s: unknown): string =>
  String(s).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[ch] ?? ch);

export const mid = (a: Pair): number => (a[0] + a[1]) / 2;
/** Price range in thousands, e.g. "$12–17k". */
export const money = (p: Pair): string => `$${p[0]}–${p[1]}k`;
/** 0–60 range, e.g. "5.6–6.0". */
export const sec = (z: Pair): string => `${z[0].toFixed(1)}–${z[1].toFixed(1)}`;
/** Model years, e.g. "2016–17". */
export const yearsLabel = ([a, b]: Pair): string => (a === b ? `${a}` : `${a}–${String(b).slice(2)}`);
