// The filter panel and the applied-filter pills above the results.
import { CARS } from './data.ts';
import { GROUPS, GROUP_KEYS } from './facets.ts';
import { pass } from './filters.ts';
import { esc } from './format.ts';
import { PRICES, PRICE_NO_MAX, S, ZMAX_ANY, ZMAX_OPTIONS } from './state.ts';

export function panelHTML(): string {
  const opt = (v: number, l: string, sel: number) => `<option value="${v}"${v === sel ? ' selected' : ''}>${l}</option>`;
  let h = `<fieldset><legend>Search</legend><input class="search" id="q" type="search" placeholder="Model or brand, e.g. Accord" value="${esc(S.q)}" autocomplete="off"></fieldset>
  <fieldset><legend>Price</legend><p class="hint">Shows cars whose price range overlaps yours</p><div class="rng">
  <select id="pmin" aria-label="Lowest price">${PRICES.slice(0, -1).map((v) => opt(v, v ? '$' + v + 'k' : 'No min', S.pmin)).join('')}</select><span>to</span>
  <select id="pmax" aria-label="Highest price">${PRICES.slice(1).map((v) => opt(v, v === PRICE_NO_MAX ? 'No max' : '$' + v + 'k', S.pmax)).join('')}</select></div></fieldset>
  <fieldset><legend>0–60 time</legend><select id="zmax" aria-label="Quickest 0 to 60 at least">${ZMAX_OPTIONS.map(([v, l]) => opt(v, l, S.zmax)).join('')}</select></fieldset>`;
  for (const g of GROUP_KEYS) {
    const G = GROUPS[g];
    h += `<fieldset><legend>${G.label}</legend>${'hint' in G && G.hint ? `<p class="hint">${G.hint}</p>` : ''}`;
    for (const [v, l] of G.opts) {
      const n = CARS.filter((c) => pass(c, g) && G.get(c).includes(v)).length;
      const on = S.sel[g].includes(v);
      h += `<label class="opt${!n && !on ? ' zero' : ''}"><input type="checkbox" data-g="${g}" value="${v}"${on ? ' checked' : ''}> <span>${l}</span><span class="ct">${n}</span></label>`;
    }
    h += '</fieldset>';
  }
  return h + '<p class="hint">Tick as many as you like. Within a group, a car shows if it matches any ticked box; across groups, it must match every group you use.</p><button class="fdone" id="fdone">Show results</button>';
}

export function pillsHTML(): string {
  const P: string[] = [];
  for (const g of GROUP_KEYS) {
    for (const v of S.sel[g]) {
      const o = GROUPS[g].opts.find((x) => x[0] === v);
      P.push(`<button class="pill" data-rm="${g}:${v}">${GROUPS[g].label}: ${o ? o[1].replace(/ \(.*\)/, '') : v}</button>`);
    }
  }
  if (S.pmin > 0 || S.pmax < PRICE_NO_MAX) P.push(`<button class="pill" data-rm="price">Price: ${S.pmin ? '$' + S.pmin + 'k' : 'any'} to ${S.pmax < PRICE_NO_MAX ? '$' + S.pmax + 'k' : 'any'}</button>`);
  if (S.zmax < ZMAX_ANY) P.push(`<button class="pill" data-rm="zmax">0–60 under ${S.zmax} s</button>`);
  if (S.q) P.push(`<button class="pill" data-rm="q">Search: ${esc(S.q)}</button>`);
  return P.length ? P.join('') + '<button class="clear" data-rm="all">Clear all</button>' : '';
}
