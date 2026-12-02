import type { CarView } from '../data.ts';
import { TIER, tierOrder } from '../facets.ts';
import { list } from '../filters.ts';
import { mid, money, sec } from '../format.ts';
import { S } from '../state.ts';
import { noMatch } from '../ui.ts';

const COLS: [key: string, label: string, value: (c: CarView) => string | number][] = [
  ['n', 'Car', (c) => c.name],
  ['p', 'Price', (c) => mid(c.price)],
  ['hp', 'hp', (c) => c.hp],
  ['tq', 'lb-ft', (c) => c.tq],
  ['z', '0–60', (c) => mid(c.z60)],
  ['m', 'Hwy mpg', (c) => c.mpg[1]],
  ['d', 'Drive', (c) => c.drive],
  ['rs', 'Back seat', (c) => c.seat],
  ['cp', 'CarPlay', (c) => c.carplay],
  ['t', 'Verdict', (c) => tierOrder[c.verdict]],
];

export function vTable(): string {
  const L = list();
  if (!L.length) return noMatch;
  const k = COLS.find((x) => x[0] === S.tsort.k) ?? COLS[4]!;
  L.sort((a, b) => {
    const A = k[2](a), B = k[2](b);
    return (A > B ? 1 : A < B ? -1 : 0) * S.tsort.dir;
  });
  let h = `<div class="panel"><h2>Every car</h2><p class="d">Tap a column to sort; tap a name for details.</p><div class="tbl"><table><thead><tr>${COLS.map((c) => `<th><button data-sort="${c[0]}">${c[1]}${S.tsort.k === c[0] ? (S.tsort.dir > 0 ? ' ▲' : ' ▼') : ''}</button></th>`).join('')}</tr></thead><tbody>`;
  for (const c of L) {
    h += `<tr><td><button class="lnk" data-id="${c.id}">${c.name}</button><br><span class="yr">${c.years}</span></td><td>${money(c.price)}</td><td>${c.hp}</td><td>${c.tq}</td><td>${sec(c.z60)}</td><td>${c.mpg[1]}</td><td>${c.drive}</td><td>${c.seat}</td><td>${c.carplay}</td><td><span class="dot t-${c.verdict}"></span> ${TIER[c.verdict]}</td></tr>`;
  }
  return h + '</tbody></table></div></div>';
}
