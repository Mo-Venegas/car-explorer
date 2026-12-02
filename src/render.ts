import { CARS, REF, ROLES, byId } from './data.ts';
import { SORTS } from './facets.ts';
import { list } from './filters.ts';
import { mid, money, sec } from './format.ts';
import { panelHTML, pillsHTML } from './panel.ts';
import { S, VIEWS, activeFilterCount, save } from './state.ts';
import { fig, flags } from './ui.ts';
import { TIER } from './facets.ts';
import { VIEW_RENDERERS } from './views/index.ts';

const $ = (id: string) => document.getElementById(id) as HTMLElement;

/** Redraws everything from state. Pass an element id to keep focus there (the search box). */
export function render(keepFocus?: string): void {
  save();
  const n = list().length;
  const compare = S.view === 'compare';
  $('sub').textContent = `${CARS.length} cars, each judged on one assumption: you buy one with records. Filter on the left, then switch views to see the same results by job, in photos, by speed, by value, or side by side.`;
  $('views').innerHTML = VIEWS.map(([k, l]) => `<button role="tab" data-view="${k}" aria-selected="${S.view === k}">${l}</button>`).join('');
  $('layout').classList.toggle('nof', compare);
  $('fpanel').innerHTML = panelHTML();
  $('pills').innerHTML = compare ? '' : pillsHTML();
  $('count').textContent = compare ? 'Pick any three cars' : `${n} of ${CARS.length} cars match`;
  const active = activeFilterCount();
  $('ftoggle').textContent = active ? `Filters (${active})` : 'Filters';
  $('fdone').textContent = `Show ${n} cars`;
  $('sort').innerHTML = Object.entries(SORTS).map(([k, [l]]) => `<option value="${k}"${k === S.sort ? ' selected' : ''}>${l}</option>`).join('');
  $('main').innerHTML = VIEW_RENDERERS[S.view]();
  if (keepFocus) {
    const el = document.getElementById(keepFocus);
    if (el instanceof HTMLInputElement) {
      el.focus();
      const L = el.value.length;
      el.setSelectionRange(L, L);
    }
  }
}

/** Opens the detail card for one car. */
export function detail(id: string): void {
  const c = byId(id);
  if (!c) return;
  const roles = c.roles.map((k) => ROLES[k]?.name ?? k).join(', ');
  const vsCamaro = (() => {
    const df = mid(c.z60) - mid(REF.camaro.z60);
    return Math.abs(df) < 0.1 ? 'about the same' : df > 0 ? df.toFixed(1) + ' s slower' : (-df).toFixed(1) + ' s quicker';
  })();
  const d = $('dlg') as HTMLDialogElement;
  d.innerHTML = `<button class="close" data-close>Close</button><h2>${c.name}</h2><span class="yr">${c.years} · ${c.make} · ${roles}</span>${flags(c)}
  <div class="photos">${fig(c, 'ext')}${fig(c, 'int')}</div>
  <dl class="kv"><div><dt>Price</dt><dd>${money(c.price)}</dd></div><div><dt>0–60</dt><dd>${sec(c.z60)} s</dd></div><div><dt>Power</dt><dd>${c.hp} hp</dd></div><div><dt>Torque</dt><dd>${c.tq} lb-ft</dd></div><div><dt>MPG</dt><dd>${c.mpg.join('/')}</dd></div><div><dt>Drive</dt><dd>${c.drive}</dd></div><div><dt>Back seat</dt><dd>${c.seat}</dd></div><div><dt>CarPlay</dt><dd>${c.carplay}</dd></div></dl>
  <p><span class="dot t-${c.verdict}"></span> <b>${TIER[c.verdict]}.</b> ${c.note}</p>
  <p><b>Proof to ask for:</b> ${c.proof}<br><b>If missing, budget:</b> ${c.deduct}</p>
  <p class="yr">Versus your ${REF.mazda3.short}: ${(mid(REF.mazda3.z60) - mid(c.z60)).toFixed(1)} s quicker to 60. Versus your ${REF.camaro.short}: ${vsCamaro}.</p>`;
  if (d.showModal) d.showModal();
  else d.setAttribute('open', '');
}
