import { CARS, REF, byId, type CarView } from '../data.ts';
import type { ReferenceCar } from '../schema.ts';
import { TIER } from '../facets.ts';
import { mid, money, sec } from '../format.ts';
import { S } from '../state.ts';
import { thumb } from '../ui.ts';

type Row = [label: string, show: (c: CarView | ReferenceCar) => string, score: ((c: CarView) => number) | null];

const isCar = (c: CarView | ReferenceCar): c is CarView => 'id' in c;

const ROWS: Row[] = [
  ['Price', (c) => (isCar(c) ? money(c.price) : 'Owned'), (c) => -mid(c.price)],
  ['Horsepower', (c) => c.hp + ' hp', (c) => c.hp],
  ['Torque', (c) => c.tq + ' lb-ft', (c) => c.tq],
  ['0–60', (c) => sec(c.z60) + ' s', (c) => -mid(c.z60)],
  ['MPG city/hwy', (c) => c.mpg.join('/'), (c) => c.mpg[1]],
  ['Drive', (c) => c.drive, null],
  ['Back seat', (c) => c.seat, null],
  ['CarPlay', (c) => c.carplay, null],
  ['Verdict', (c) => (isCar(c) ? TIER[c.verdict] : ''), null],
  ['Upkeep proof', (c) => (isCar(c) ? c.proof : ''), null],
  ['If missing', (c) => (isCar(c) ? c.deduct : ''), null],
];

export function vCompare(): string {
  const opts = (sel: string) => CARS.map((c) => `<option value="${c.id}"${c.id === sel ? ' selected' : ''}>${c.name} ${c.years}</option>`).join('');
  let h = `<div class="panel"><h2>Side by side</h2><p class="d">Pick three cars; your current two sit on the right for reference. Teal marks the best of the three.</p><div class="cmpsel">`;
  S.cmp.forEach((id, i) => (h += `<select data-cmp="${i}" aria-label="Car ${i + 1}">${opts(id)}</select>`));
  h += '</div>';
  const P = S.cmp.map(byId).filter((c): c is CarView => !!c);
  h += `<div class="tbl"><table><thead><tr><th></th>${P.map((c) => `<th>${thumb(c)}${c.name}<br><span class="yr">${c.years}</span></th>`).join('')}<th>${REF.mazda3.name}</th><th>${REF.camaro.name}</th></tr></thead><tbody>`;
  for (const [lab, show, score] of ROWS) {
    const best = score ? Math.max(...P.map(score)) : null;
    h += `<tr><th>${lab}</th>${P.map((c) => `<td${score && score(c) === best ? ' class="best"' : ''}>${show(c)}</td>`).join('')}<td>${show(REF.mazda3)}</td><td>${show(REF.camaro)}</td></tr>`;
  }
  return h + '</tbody></table></div></div>';
}
