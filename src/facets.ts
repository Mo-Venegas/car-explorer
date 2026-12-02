// Filter groups and sort orders. Filter rules (Design > Filter Rules):
// within a group a car matches any ticked option; across groups it must
// match every group in use.
import { ROLES, type CarView, type VerdictCode } from './data.ts';
import { mid } from './format.ts';

export const TIER: Record<VerdictCode, string> = { s: 'Strong buy', g: 'Good buy', c: 'Conditional' };
export const tierOrder: Record<VerdictCode, number> = { s: 0, g: 1, c: 2 };

interface Group {
  label: string;
  hint?: string;
  opts: [value: string, label: string][];
  get: (c: CarView) => string[];
}

export const GROUPS = {
  job: {
    label: 'Job',
    hint: 'What you need the car to do',
    opts: Object.entries(ROLES).map(([k, r]): [string, string] => [k, r.filterLabel]),
    get: (c) => c.roles,
  },
  tier: {
    label: 'Verdict',
    hint: 'How safe a buy it is with records',
    opts: [['s', 'Strong buy'], ['g', 'Good buy'], ['c', 'Conditional on a repair']],
    get: (c) => [c.verdict],
  },
  drive: {
    label: 'Drive',
    opts: [['FWD', 'Front-wheel'], ['RWD', 'Rear-wheel'], ['AWD', 'All-wheel']],
    get: (c) => c.drive.split('/'),
  },
  body: {
    label: 'Body',
    opts: [['Sedan', 'Sedan'], ['Liftback', 'Liftback (hatch-like)']],
    get: (c) => [c.liftback ? 'Liftback' : 'Sedan'],
  },
  seat: {
    label: 'Back seat',
    opts: [['Huge', 'Huge'], ['Big', 'Camry or Accord size'], ['Normal', 'Smaller']],
    get: (c) => [c.seat],
  },
  cp: {
    label: 'CarPlay',
    opts: [['Factory', 'Factory'], ['Other', 'Some years, or swap the radio']],
    get: (c) => [c.carplay === 'Factory' ? 'Factory' : 'Other'],
  },
  origin: {
    label: 'Maker',
    opts: [['Japan', 'Japanese'], ['US', 'American'], ['Korea', 'Korean']],
    get: (c) => [c.origin],
  },
} satisfies Record<string, Group>;

export type GroupKey = keyof typeof GROUPS;
export const GROUP_KEYS = Object.keys(GROUPS) as GroupKey[];

type Sorter = (a: CarView, b: CarView) => number;
export const SORTS = {
  t: ['Best buy first', (a, b) => tierOrder[a.verdict] - tierOrder[b.verdict] || mid(a.z60) - mid(b.z60)],
  z: ['Fastest', (a, b) => mid(a.z60) - mid(b.z60)],
  p: ['Cheapest', (a, b) => mid(a.price) - mid(b.price)],
  hp: ['Most power', (a, b) => b.hp - a.hp],
  m: ['Best highway mpg', (a, b) => b.mpg[1] - a.mpg[1]],
} satisfies Record<string, [string, Sorter]>;

export type SortKey = keyof typeof SORTS;
export const isSortKey = (k: unknown): k is SortKey => typeof k === 'string' && Object.hasOwn(SORTS, k);
