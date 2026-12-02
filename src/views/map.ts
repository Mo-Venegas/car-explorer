import { REF } from '../data.ts';
import { list } from '../filters.ts';
import { mid, money, sec } from '../format.ts';
import { legend, noMatch, VERDICT_COLOR } from '../ui.ts';

export function vMap(): string {
  const L = list();
  if (!L.length) return noMatch;
  // Chart box, padding, and axis ranges: price $5–28k across, 0–60 4.5–8 s down.
  const W = 660, H = 400, pl = 46, pr = 16, pt = 16, pb = 40, x0 = 5, x1 = 28, y0 = 4.5, y1 = 8;
  const X = (v: number) => pl + ((v - x0) / (x1 - x0)) * (W - pl - pr);
  const Y = (v: number) => pt + ((v - y0) / (y1 - y0)) * (H - pt - pb);
  const m3 = mid(REF.mazda3.z60), cam = mid(REF.camaro.z60);
  let g = '';
  for (let v = 5; v <= 28; v += 5) g += `<line class="grid" x1="${X(v)}" x2="${X(v)}" y1="${pt}" y2="${H - pb}"/><text x="${X(v)}" y="${H - pb + 16}" text-anchor="middle">$${v}k</text>`;
  for (let v = 4.5; v <= 8.001; v += 0.5) g += `<line class="grid" x1="${pl}" x2="${W - pr}" y1="${Y(v)}" y2="${Y(v)}"/><text x="${pl - 6}" y="${Y(v) + 4}" text-anchor="end">${v.toFixed(1)}</text>`;
  g += `<line x1="${pl}" x2="${W - pr}" y1="${Y(m3)}" y2="${Y(m3)}" stroke="var(--ref)" stroke-width="2" stroke-dasharray="5 4"/><text x="${W - pr - 4}" y="${Y(m3) - 6}" text-anchor="end" style="fill:var(--ref)">Your ${REF.mazda3.short}</text>`;
  g += `<line x1="${pl}" x2="${W - pr}" y1="${Y(cam)}" y2="${Y(cam)}" stroke="var(--ink)" stroke-opacity=".5" stroke-width="2" stroke-dasharray="5 4"/><text x="${W - pr - 4}" y="${Y(cam) - 6}" text-anchor="end">Your ${REF.camaro.short}</text>`;
  g += `<text x="${pl + 6}" y="${pt + 14}">Faster and cheaper</text>`;
  g += `<text x="${(W + pl) / 2}" y="${H - 6}" text-anchor="middle">Price (middle of range)</text>`;
  g += `<text transform="translate(12 ${(H - pb + pt) / 2}) rotate(-90)" text-anchor="middle">0–60 seconds</text>`;
  for (const c of L) {
    const cx = X(mid(c.price)), cy = Y(mid(c.z60)), col = VERDICT_COLOR[c.verdict];
    g += `<line x1="${X(c.price[0])}" x2="${X(c.price[1])}" y1="${cy}" y2="${cy}" stroke="${col}" stroke-opacity=".35" stroke-width="2"/>`;
    g += `<circle data-id="${c.id}" cx="${cx}" cy="${cy}" r="7" fill="${col}" tabindex="0"><title>${c.name} ${c.years}: ${money(c.price)}, ${sec(c.z60)} s</title></circle>`;
  }
  return `<div class="panel"><h2>Price against speed</h2><p class="d">Up and left is faster for less money. Faint lines show each car's price range. Tap a dot for details.</p>${legend}<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Scatter of price against 0 to 60 time">${g}</svg></div>`;
}
