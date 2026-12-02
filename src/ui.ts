// Small pieces of markup shared by several views.
import { PHOTOS, type CarView } from './data.ts';
import { TIER } from './facets.ts';
import { esc, money, sec } from './format.ts';

function interiorSearch(c: CarView): string {
  return 'https://www.google.com/search?tbm=isch&q=' + encodeURIComponent(c.years.slice(0, 4) + ' ' + c.name.replace(/\s*\(.*\)/, '') + ' interior');
}

export function fig(c: CarView, kind: 'ext' | 'int'): string {
  const x = PHOTOS[c.id]?.[kind];
  if (!x) {
    return kind === 'int'
      ? `<div class="nophoto"><span>No free interior photo found.<br><a href="${interiorSearch(c)}" target="_blank" rel="noopener">Search interior photos</a></span></div>`
      : '<div class="nophoto">No photo</div>';
  }
  return `<figure><img src="${x.url}" alt="${esc(c.name)} ${kind === 'ext' ? 'exterior' : 'interior'}" loading="lazy"><figcaption>Photo: <a href="${x.page}" target="_blank" rel="noopener">${esc(x.author)}</a>, ${esc(x.license)}</figcaption></figure>`;
}

export function thumb(c: CarView): string {
  const x = PHOTOS[c.id]?.ext;
  return x ? `<img class="thumb" src="${x.url}" alt="" loading="lazy">` : '<span class="thumb"></span>';
}

export function flags(c: CarView): string {
  let f = '';
  if (c.liftback) f += '<span class="flag">Liftback</span>';
  for (const fl of c.flags) f += `<span class="flag">${fl}</span>`;
  if (c.carplay === 'Factory') f += '<span class="flag">CarPlay</span>';
  return f;
}

export function row(c: CarView): string {
  return `<button class="row" data-id="${c.id}">${thumb(c)}
  <span><span class="dot t-${c.verdict}" title="${TIER[c.verdict]}"></span> <span class="nm">${c.name}</span><br><span class="yr">${c.years} · ${c.drive}</span>${flags(c)}</span>
  <span class="num"><b>${sec(c.z60)} s</b><br>${money(c.price)}</span></button>`;
}

export const legend = `<div class="legend"><span><i class="dot t-s"></i>Strong buy</span><span><i class="dot t-g"></i>Good buy</span><span><i class="dot t-c"></i>Conditional on a repair or records</span></div>`;

export const noMatch = '<p class="empty">No cars match. Remove a filter above to widen the search.</p>';

/** Verdict colours, used by the charts. */
export const VERDICT_COLOR = { s: 'var(--teal)', g: 'var(--amber)', c: 'var(--red)' } as const;
