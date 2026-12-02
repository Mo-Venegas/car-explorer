// The catalog as the app sees it. The build (scripts/build-catalog.ts) has
// already validated and sorted it; here it's flattened into what views need.
import raw from './generated/catalog.json';
import type { Car, Catalog } from './schema.ts';
import { yearsLabel, type Pair } from './format.ts';

const catalog = raw as unknown as Catalog;

/** Verdict as a one-letter code, which is also the CSS class suffix (t-s, t-g, t-c). */
export type VerdictCode = 's' | 'g' | 'c';
const VERDICT_CODE = { strong: 's', good: 'g', conditional: 'c' } as const;

export interface CarView {
  id: string;
  name: string;
  make: string;
  origin: string;
  years: string;
  /** Headline variant's drive, e.g. "FWD/AWD". */
  drive: string;
  hp: number;
  tq: number;
  z60: Pair;
  mpg: Pair;
  price: Pair;
  verdict: VerdictCode;
  /** Role tags from the active preset. */
  roles: string[];
  carplay: string;
  seat: string;
  liftback: boolean;
  flags: string[];
  proof: string;
  deduct: string;
  note: string;
}

function toView(c: Car & { verdict: NonNullable<Car['verdict']> }): CarView {
  const v = c.variants[0]!;
  return {
    id: c.id,
    name: c.name,
    make: c.make,
    origin: catalog.makes[c.make]?.origin ?? 'Other',
    years: yearsLabel(c.years),
    drive: v.drive.join('/'),
    hp: v.hp,
    tq: v.tq,
    z60: v.z60,
    mpg: v.mpg,
    price: c.price,
    verdict: VERDICT_CODE[c.verdict],
    roles: c.presets.mo ?? [],
    carplay: c.carplay,
    seat: c.seat,
    liftback: c.body.includes('liftback'),
    flags: c.flags,
    proof: c.proof ?? '',
    deduct: c.deduct ?? '',
    note: c.note ?? '',
  };
}

// Auto-tier cars (no verdict yet) aren't shown until the views can label
// them as unreviewed; that comes with catalog breadth (Stage 3).
export const CARS: CarView[] = catalog.cars
  .filter((c): c is Car & { verdict: NonNullable<Car['verdict']> } => c.verdict !== null)
  .map(toView);

export const PHOTOS = catalog.photos;
export const PRESET = catalog.preset;
export const ROLES = PRESET.roles;
export const REF = PRESET.reference;

export const byId = (id: string): CarView | undefined => CARS.find((c) => c.id === id);
