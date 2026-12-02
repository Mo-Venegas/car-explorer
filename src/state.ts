// App state, and saving it between visits.
import { GROUPS, GROUP_KEYS, isSortKey, type GroupKey, type SortKey } from './facets.ts';
import { PRESET } from './data.ts';

export const VIEWS = [
  ['roles', 'By role'],
  ['gallery', 'Gallery'],
  ['speed', 'Speed'],
  ['map', 'Price vs speed'],
  ['compare', 'Compare'],
  ['table', 'Table'],
  ['upkeep', 'Upkeep'],
] as const;
export type ViewKey = (typeof VIEWS)[number][0];
const isViewKey = (k: unknown): k is ViewKey => VIEWS.some(([v]) => v === k);

/** Price steps in $k; the last one means "no max". */
export const PRICES = [0, 6, 8, 10, 12, 14, 16, 18, 20, 22, 25, 30];
export const PRICE_NO_MAX = 30;
export const ZMAX_OPTIONS: [number, string][] = [
  [9, 'Any speed'],
  [7, 'Under 7 s'],
  [6.5, 'Under 6.5 s'],
  [6, 'Under 6 s (Camaro pace)'],
  [5.5, 'Under 5.5 s'],
];
export const ZMAX_ANY = 9;

export interface Filters {
  sel: Record<GroupKey, string[]>;
  pmin: number;
  pmax: number;
  zmax: number;
  q: string;
  sort: SortKey;
}

export function defaultFilters(): Filters {
  return {
    sel: Object.fromEntries(GROUP_KEYS.map((g) => [g, []])) as unknown as Record<GroupKey, string[]>,
    pmin: 0,
    pmax: PRICE_NO_MAX,
    zmax: ZMAX_ANY,
    q: '',
    sort: 't',
  };
}

export const S: Filters & {
  view: ViewKey;
  tsort: { k: string; dir: 1 | -1 };
  cmp: string[];
} = {
  view: 'roles',
  ...defaultFilters(),
  tsort: { k: 'z', dir: 1 },
  cmp: [...PRESET.compareDefault],
};

export const activeFilterCount = (): number =>
  Object.values(S.sel).reduce((a, v) => a + v.length, 0) +
  (S.pmin > 0 || S.pmax < PRICE_NO_MAX ? 1 : 0) +
  (S.zmax < ZMAX_ANY ? 1 : 0) +
  (S.q ? 1 : 0);

// Saved state. Every value is checked against what this version of the app
// offers, so state saved by an older or newer version can never break it:
// unknown filter options, views or sorts are dropped and the defaults used.
const STORAGE_KEY = 'carExplorer';
const STORAGE_VERSION = 2; // v3 saved without a version; treat that as 1.

export function loadSaved(): void {
  let sv: Record<string, unknown> | null = null;
  try {
    sv = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
  } catch {
    return;
  }
  if (!sv || typeof sv !== 'object') return;
  if (isViewKey(sv.view)) S.view = sv.view;
  if (isSortKey(sv.sort)) S.sort = sv.sort;
  if (typeof sv.q === 'string') S.q = sv.q;
  if (ZMAX_OPTIONS.some(([v]) => v === sv.zmax)) S.zmax = sv.zmax as number;
  const pmin = sv.pmin, pmax = sv.pmax;
  if (typeof pmin === 'number' && typeof pmax === 'number' && PRICES.slice(0, -1).includes(pmin) && PRICES.slice(1).includes(pmax) && pmin < pmax) {
    S.pmin = pmin;
    S.pmax = pmax;
  }
  const sel = sv.sel as Record<string, unknown> | undefined;
  if (sel && typeof sel === 'object') {
    for (const g of GROUP_KEYS) {
      const saved = sel[g];
      if (!Array.isArray(saved)) continue;
      const valid = new Set(GROUPS[g].opts.map(([v]) => v));
      S.sel[g] = [...new Set(saved.filter((v): v is string => typeof v === 'string' && valid.has(v)))];
    }
  }
}

export function save(): void {
  try {
    const { view, sel, pmin, pmax, zmax, q, sort } = S;
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ v: STORAGE_VERSION, view, sel, pmin, pmax, zmax, q, sort }));
  } catch {
    // Storage can be blocked (private windows, some file:// setups). The app works without it.
  }
}
