// Reads everything in data/, checks it, and writes src/generated/catalog.json
// for the app to bundle. Fails loudly on bad data so it never ships.
import { readdirSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { z } from 'zod';
import { Car, Catalog, Make, Preset, PhotoSet } from '../src/schema.ts';
import { readJson, writeJson } from './lib/json.ts';

/** Above this the app starts to feel heavy on a phone; raise it on purpose, not by accident. */
const BUDGET_BYTES = 1_500_000;

const errors: string[] = [];
const fail = (msg: string) => errors.push(msg);

function parse<T extends z.ZodType>(schema: T, value: unknown, where: string): z.infer<T> | undefined {
  const r = schema.safeParse(value);
  if (r.success) return r.data;
  for (const issue of r.error.issues) fail(`${where} → ${issue.path.join('.') || '(root)'}: ${issue.message}`);
  return undefined;
}

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-');

// Cars: one file per make.
const cars: Car[] = [];
for (const file of readdirSync('data/cars').filter((f) => f.endsWith('.json')).sort()) {
  const path = join('data/cars', file);
  const list = parse(z.array(Car), readJson(path), path);
  if (!list) continue;
  for (const car of list) {
    if (slug(car.make) + '.json' !== file) fail(`${path} → ${car.id}: make "${car.make}" belongs in ${slug(car.make)}.json`);
    cars.push(car);
  }
}

const makes = parse(z.record(z.string(), Make), readJson('data/makes.json'), 'data/makes.json') ?? {};
const preset = parse(Preset, readJson('data/presets/mo.json'), 'data/presets/mo.json');
const photos = parse(z.record(z.string(), PhotoSet), readJson('data/photos.json'), 'data/photos.json') ?? {};

// Cross-checks between files.
const ids = new Set<string>();
for (const c of cars) {
  if (ids.has(c.id)) fail(`Duplicate car id "${c.id}"`);
  ids.add(c.id);
  if (!makes[c.make]) fail(`${c.id}: make "${c.make}" is missing from data/makes.json`);
  for (const tag of c.presets.mo ?? []) {
    if (preset && !preset.roles[tag]) fail(`${c.id}: preset tag "${tag}" is not a role in data/presets/mo.json`);
  }
}
for (const id of Object.keys(photos)) if (!ids.has(id)) fail(`data/photos.json: "${id}" is not a car id`);
for (const id of preset?.compareDefault ?? []) if (!ids.has(id)) fail(`data/presets/mo.json: compareDefault "${id}" is not a car id`);

if (errors.length || !preset) {
  console.error(`Catalog has ${errors.length} problem(s):\n  ` + errors.join('\n  '));
  process.exit(1);
}

// A stable order that reads well in lists: make, then name, then first year.
const cmp = (a: string | number, b: string | number) => (a < b ? -1 : a > b ? 1 : 0);
cars.sort((a, b) => cmp(a.make, b.make) || cmp(a.name, b.name) || cmp(a.years[0], b.years[0]));

const catalog: Catalog = Catalog.parse({ cars, makes, preset, photos });
const out = JSON.stringify(catalog);
mkdirSync('src/generated', { recursive: true });
writeFileSync('src/generated/catalog.json', out);
// Lets editors (VS Code, see .vscode/settings.json) autocomplete and check car files.
writeJson('data/cars.schema.json', z.toJSONSchema(z.array(Car), { io: 'input', unrepresentable: 'any' }));

const kb = (n: number) => `${(n / 1024).toFixed(1)} KB`;
const carBytes = JSON.stringify(cars).length;
console.log(
  `Catalog OK: ${cars.length} cars, ${kb(out.length)} total ` +
    `(cars ${kb(carBytes)}, about ${Math.round(carBytes / cars.length)} bytes each; budget ${kb(BUDGET_BYTES)}).`,
);
if (out.length > BUDGET_BYTES) {
  console.error('Over the size budget. Move long text to research pages, or raise BUDGET_BYTES on purpose.');
  process.exit(1);
}
