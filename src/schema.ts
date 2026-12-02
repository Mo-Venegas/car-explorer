// The catalog's data model. This is the one place that defines what a car
// record looks like: the build validates every file in data/ against it, and
// the app imports its types (type-only, so zod never ships in the app).
import { z } from 'zod';

const year = z.number().int().min(1950).max(2100);
/** A [low, high] pair, such as a 0–60 range or a price range. */
const range = z
  .tuple([z.number(), z.number()])
  .refine(([lo, hi]) => lo <= hi, 'range must be [low, high]');

export const Drive = z.enum(['FWD', 'RWD', 'AWD']);
export const Body = z.enum(['sedan', 'liftback', 'coupe', 'hatchback', 'wagon', 'convertible', 'suv', 'truck', 'van']);
export const Seat = z.enum(['Huge', 'Big', 'Normal', 'Small', 'Tiny']);
export const Tier = z.enum(['auto', 'reviewed', 'deep']);
export const Verdict = z.enum(['strong', 'good', 'conditional']);

/** One engine/drivetrain combination within a car. The first one is the headline. */
export const Variant = z.strictObject({
  engine: z.string().optional(),
  hp: z.number().int().positive(),
  tq: z.number().int().positive(),
  trans: z.string().optional(),
  drive: z.array(Drive).min(1),
  /** Published 0–60 times in seconds, always approximate. */
  z60: range,
  /** [city, highway] mpg. */
  mpg: z.tuple([z.number(), z.number()]),
});

/** How a car is named in each outside data source, so the scripts can find it. */
export const SourceNames = z.strictObject({
  /** EPA `model` values (fueleconomy.gov), e.g. ["Accord"] or ["Equinox FWD", "Equinox AWD"]. */
  epa: z.array(z.string()).min(1).optional(),
  /** NHTSA model names (api.nhtsa.gov), e.g. ["ACCORD"]. */
  nhtsa: z.array(z.string()).min(1).optional(),
});

/**
 * One car: a model generation, or a distinct year range of one (a facelift,
 * or a trim with its own engine). Everything here ships in the app, so keep
 * text short; long research belongs on a separate research page.
 */
export const Car = z
  .strictObject({
    id: z.string().regex(/^[a-z0-9-]+$/, 'lowercase letters, digits and dashes only'),
    make: z.string(),
    model: z.string(),
    gen: z.string(),
    /** Display name, usually with the trims worth buying. */
    name: z.string(),
    years: z.tuple([year, year]).refine(([a, b]) => a <= b, 'years must be [first, last]'),
    body: z.array(Body).min(1),
    seat: Seat,
    variants: z.array(Variant).min(1),
    /** Typical asking price in thousands of dollars. Always an estimate. */
    price: range,
    carplay: z.string(),
    tier: Tier,
    /** Set from the Reviewed tier up; null at Auto. */
    verdict: Verdict.nullable(),
    /** Records to ask for. */
    proof: z.string().nullable(),
    /** Rough cost to take off the offer if the proof is missing. */
    deduct: z.string().nullable(),
    note: z.string().nullable(),
    /** Short warnings shown as badges, e.g. "Opel-built". */
    flags: z.array(z.string()),
    /** Preset tags, keyed by preset id, e.g. { "mo": ["A", "D"] }. */
    presets: z.record(z.string(), z.array(z.string())),
    /** Research page slug, or null if there isn't one yet. */
    research: z.string().nullable(),
    sourceNames: SourceNames.optional(),
  })
  .superRefine((c, ctx) => {
    if ((c.tier === 'auto') !== (c.verdict === null)) {
      ctx.addIssue({ code: 'custom', path: ['verdict'], message: 'verdict must be null at the auto tier and set above it' });
    }
  });

export const Make = z.strictObject({
  origin: z.enum(['Japan', 'US', 'Korea', 'Europe', 'China', 'Other']),
});

export const ReferenceCar = z.strictObject({
  name: z.string(),
  short: z.string(),
  hp: z.number(),
  tq: z.number(),
  z60: range,
  mpg: z.tuple([z.number(), z.number()]),
  drive: z.string(),
  seat: z.string(),
  carplay: z.string(),
});

export const Preset = z.strictObject({
  name: z.string(),
  /** Jobs a car can be tagged with, keyed by tag. */
  roles: z.record(
    z.string(),
    z.strictObject({ name: z.string(), desc: z.string(), filterLabel: z.string() }),
  ),
  /** The cars the buyer owns now, drawn as reference points. */
  reference: z.strictObject({ mazda3: ReferenceCar, camaro: ReferenceCar }),
  compareDefault: z.array(z.string()).min(1),
});

export const Photo = z.strictObject({
  url: z.url(),
  page: z.url(),
  author: z.string(),
  license: z.string(),
});
export const PhotoSet = z.strictObject({ ext: Photo.optional(), int: Photo.optional() });

/** What the build hands the app: everything in data/, merged and checked. */
export const Catalog = z.strictObject({
  cars: z.array(Car),
  makes: z.record(z.string(), Make),
  preset: Preset,
  photos: z.record(z.string(), PhotoSet),
});

export type Car = z.infer<typeof Car>;
export type Variant = z.infer<typeof Variant>;
export type Make = z.infer<typeof Make>;
export type Preset = z.infer<typeof Preset>;
export type ReferenceCar = z.infer<typeof ReferenceCar>;
export type Photo = z.infer<typeof Photo>;
export type PhotoSet = z.infer<typeof PhotoSet>;
export type Catalog = z.infer<typeof Catalog>;
