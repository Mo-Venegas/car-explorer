// One-off: moved the 33 cars out of releases/car_explorer_v3.html into data/.
// Kept for the record of how v3's short fields map onto the data model.
// Re-running it overwrites data/, so only do that on purpose.
import { readFileSync, mkdirSync } from 'node:fs';
import vm from 'node:vm';
import { writeJson } from '../lib/json.ts';

type V3Car = {
  id: string; n: string; y: string; b: string; d: string; hp: number; tq: number;
  z: [number, number]; m: [number, number]; p: [number, number]; t: 's' | 'g' | 'c';
  r: string[]; cp: string; rs: string; h?: boolean; fl?: string; up: string; dd: string; note: string;
};
type V3Img = Record<string, Record<'ext' | 'int', { u: string; p: string; by: string; l: string } | undefined>>;

const html = readFileSync('releases/car_explorer_v3.html', 'utf8');
const script = html.slice(html.indexOf('<script>') + 8, html.indexOf('const esc='));
const ctx: Record<string, unknown> = {};
vm.runInNewContext(`${script}; out.C = C; out.IMG = IMG;`, { out: ctx });
const C = ctx.C as V3Car[];
const IMG = ctx.IMG as V3Img;

// What v3 didn't record: model, generation and headline engine.
const EXTRA: Record<string, [model: string, gen: string, engine: string]> = {
  accord16: ['Accord', '9th', '3.5 V6'],
  accord13: ['Accord', '9th', '3.5 V6'],
  accord11: ['Accord', '8th', '3.5 V6'],
  accord18: ['Accord', '10th', '2.0T I4'],
  camry12: ['Camry', 'XV50', '3.5 V6'],
  camry15: ['Camry', 'XV50', '3.5 V6'],
  camry18: ['Camry', 'XV70', '3.5 V6'],
  avalon: ['Avalon', 'XX40', '3.5 V6'],
  es350: ['ES', 'XV60', '3.5 V6'],
  gs350: ['GS', 'L10', '3.5 V6'],
  m6turbo: ['Mazda6', 'GJ', '2.5T I4'],
  m6v6: ['Mazda6', 'GH', '3.7 V6'],
  legacy: ['Legacy', 'BN', '3.6 H6'],
  impala16: ['Impala', '10th', '3.6 V6'],
  impala14: ['Impala', '10th', '3.6 V6'],
  malibu: ['Malibu', '9th', '2.0T I4'],
  regal14: ['Regal', '5th', '2.0T I4'],
  regal11: ['Regal', '5th', '2.0T I4'],
  regalsb: ['Regal', '6th', '2.0T I4'],
  regalgs: ['Regal', '6th', '3.6 V6'],
  lacrosse: ['LaCrosse', '3rd', '3.6 V6'],
  cts: ['CTS', '3rd', '3.6 V6'],
  g8: ['G8', '1st', '6.0 V8'],
  fusion: ['Fusion', '2nd', '2.0T I4'],
  fusionsport: ['Fusion', '2nd', '2.7T V6'],
  sho: ['Taurus', '6th', '3.5T V6'],
  mkz: ['MKZ', '2nd', '3.0T V6'],
  genesis: ['Genesis', 'BH', '3.8 V6'],
  g80: ['G80', 'DH', '3.8 V6'],
  cadenza: ['Cadenza', 'YG', '3.3 V6'],
  stinger2: ['Stinger', 'CK', '2.0T I4'],
  stingergt: ['Stinger', 'CK', '3.3T V6'],
  // v3 mixes the 2015 Optima (TF) with the 2016-20 Optima (JF) and the Sonata 2.0T.
  optima: ['Optima', 'TF/JF', '2.0T I4'],
};
const VERDICT = { s: 'strong', g: 'good', c: 'conditional' } as const;

const years = (y: string): [number, number] => {
  const [a, b] = y.split('–');
  const first = Number(a);
  return [first, Number(String(first).slice(0, 2) + b)];
};
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-');

const byMake = new Map<string, unknown[]>();
for (const c of C) {
  const extra = EXTRA[c.id];
  if (!extra) throw new Error(`No model/gen for ${c.id}`);
  const [model, gen, engine] = extra;
  const car = {
    id: c.id,
    make: c.b,
    model,
    gen,
    name: c.n,
    years: years(c.y),
    body: [c.h ? 'liftback' : 'sedan'],
    seat: c.rs,
    variants: [{ engine, hp: c.hp, tq: c.tq, drive: c.d.split('/'), z60: c.z, mpg: c.m }],
    price: c.p,
    carplay: c.cp,
    tier: 'reviewed',
    verdict: VERDICT[c.t],
    proof: c.up,
    deduct: c.dd,
    note: c.note,
    flags: c.fl ? [c.fl] : [],
    presets: { mo: c.r },
    research: null,
  };
  if (!byMake.has(c.b)) byMake.set(c.b, []);
  byMake.get(c.b)!.push(car);
}

mkdirSync('data/cars', { recursive: true });
for (const [make, cars] of byMake) writeJson(`data/cars/${slug(make)}.json`, cars);

const photos: Record<string, object> = {};
for (const [id, set] of Object.entries(IMG)) {
  const out: Record<string, object> = {};
  for (const kind of ['ext', 'int'] as const) {
    const x = set[kind];
    if (x) out[kind] = { url: x.u, page: x.p, author: x.by, license: x.l };
  }
  photos[id] = out;
}
writeJson('data/photos.json', photos);
console.log(`Wrote ${C.length} cars in ${byMake.size} make files, and ${Object.keys(photos).length} photo sets.`);
