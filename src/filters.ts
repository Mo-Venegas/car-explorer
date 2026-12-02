import { CARS, type CarView } from './data.ts';
import { GROUPS, GROUP_KEYS, SORTS, type GroupKey } from './facets.ts';
import { S } from './state.ts';
import { mid } from './format.ts';

/** Does a car pass the current filters? `skip` leaves one group out, for option counts. */
export function pass(c: CarView, skip?: GroupKey): boolean {
  for (const g of GROUP_KEYS) {
    if (g === skip) continue;
    const sel = S.sel[g];
    if (sel.length && !GROUPS[g].get(c).some((v) => sel.includes(v))) return false;
  }
  if (c.price[0] > S.pmax || c.price[1] < S.pmin) return false;
  if (c.z60[0] > S.zmax) return false;
  if (S.q) {
    const q = S.q.toLowerCase();
    if (!`${c.name} ${c.make} ${c.years}`.toLowerCase().includes(q)) return false;
  }
  return true;
}

export const list = (): CarView[] => CARS.filter((c) => pass(c));
export const sorter = () => SORTS[S.sort][1];

export interface GroupStats {
  n: number;
  med: number;
  fast: CarView;
  eco: CarView;
  lo: number;
  hi: number;
  hp: number;
}

export function stats(L: CarView[]): GroupStats | null {
  if (!L.length) return null;
  const zs = L.map((c) => mid(c.z60)).sort((a, b) => a - b);
  const med = zs.length % 2 ? zs[(zs.length - 1) / 2]! : (zs[zs.length / 2 - 1]! + zs[zs.length / 2]!) / 2;
  const fast = L.reduce((a, c) => (c.z60[0] < a.z60[0] ? c : a));
  const eco = L.reduce((a, c) => (c.mpg[1] > a.mpg[1] ? c : a));
  const lo = Math.min(...L.map((c) => c.price[0]));
  const hi = Math.max(...L.map((c) => c.price[1]));
  const hp = Math.round(L.reduce((s, c) => s + c.hp, 0) / L.length);
  return { n: L.length, med, fast, eco, lo, hi, hp };
}
