import { PHOTOS } from '../data.ts';
import { list, sorter } from '../filters.ts';
import { esc, money, sec } from '../format.ts';
import { flags, legend, noMatch } from '../ui.ts';

export function vGallery(): string {
  const L = list().sort(sorter());
  if (!L.length) return noMatch;
  const cards = L.map((c) => {
    const x = PHOTOS[c.id]?.ext;
    const img = x ? `<img src="${x.url}" alt="${esc(c.name)}" loading="lazy">` : '<span class="nophoto">No photo</span>';
    return `<button class="gcard" data-id="${c.id}">${img}<div class="gb"><span class="dot t-${c.verdict}"></span> <span class="nm">${c.name}</span><br><span class="yr">${c.years} · ${c.drive}</span>${flags(c)}<div class="gs"><span><b>${sec(c.z60)}</b> s</span><span><b>${c.hp}</b> hp</span><span><b>${money(c.price)}</b></span></div></div></button>`;
  });
  return legend + `<div class="gal">${cards.join('')}</div>`;
}
