// Stage 2, step 3: checks each car's mpg, drive and transmission against the
// EPA fuel economy data (fueleconomy.gov, updated as new model years are
// certified). Writes data/derived/epa.json and reports/epa-check.md.
//
//   npm run pull:epa              uses the cached download if under a week old
//   npm run pull:epa -- --refresh downloads it again
import { mkdirSync, writeFileSync } from 'node:fs';
import type { Car } from '../src/schema.ts';
import { loadCars, parseEngine, today } from './lib/catalog.ts';
import { parseCsv } from './lib/csv.ts';
import { cachedText } from './lib/fetch.ts';
import { writeJson } from './lib/json.ts';

const EPA_URL = 'https://www.fueleconomy.gov/feg/epadata/vehicles.csv';

type Row = Record<string, string>;

const DRIVE: Record<string, string> = {
  'Front-Wheel Drive': 'FWD',
  'Rear-Wheel Drive': 'RWD',
  'All-Wheel Drive': 'AWD',
  '4-Wheel or All-Wheel Drive': 'AWD',
  '4-Wheel Drive': 'AWD',
  'Part-time 4-Wheel Drive': 'AWD',
};
/** Body styles sold under the same model name that a sedan record shouldn't pick up. */
const OTHER_BODIES = /wagon|coupe|convertible|tourx|crosstour/i;
/** Hybrids, plug-ins, CNG and EVs have their own records if we ever add them. */
const SKIP_ATV = new Set(['Hybrid', 'Plug-in Hybrid', 'CNG', 'Bifuel (CNG)', 'Bifuel (LPG)', 'EV']);

const range = (xs: number[]): [number, number] => [Math.min(...xs), Math.max(...xs)];
const uniq = <T>(xs: T[]) => [...new Set(xs)].sort();

function matchRows(car: Car, rows: Row[]): Row[] {
  const names = new Set(car.sourceNames?.epa ?? [car.model]);
  const engine = parseEngine(car.variants[0]!);
  return rows.filter((r) => {
    const y = Number(r.year);
    if (r.make !== car.make || y < car.years[0] || y > car.years[1]) return false;
    if (!names.has(r.baseModel!) && !names.has(r.model!)) return false;
    if (SKIP_ATV.has(r.atvType!) || r.model!.match(/hybrid/i)) return false;
    if (OTHER_BODIES.test(r.model!) && !car.body.some((b) => r.model!.toLowerCase().includes(b))) return false;
    if (engine) {
      if (Math.abs(Number(r.displ) - engine.displ) > 0.05) return false;
      if (Number(r.cylinders) !== engine.cylinders) return false;
      if ((r.tCharger === 'T' || r.sCharger === 'S') !== engine.turbo) return false;
    }
    return true;
  });
}

const csv = await cachedText(EPA_URL, 'cache/epa/vehicles.csv', 7);
const rows = parseCsv(csv);
const cars = loadCars();
console.log(`EPA file: ${rows.length} vehicle configurations. Checking ${cars.length} cars…`);

const derived: Record<string, unknown> = {};
const lines: string[] = [];
const problems: string[] = [];
let checked = 0;

for (const car of cars) {
  const matched = matchRows(car, rows);
  const v = car.variants[0]!;
  if (!matched.length) {
    problems.push(`- **${car.id}** (${car.make} ${car.model} ${car.years.join('–')}, ${v.engine ?? 'engine not set'}): no EPA match. Check the model name (add \`sourceNames.epa\`) or the engine.`);
    continue;
  }
  checked++;
  // The brief is automatics, so compare against automatic versions when there are any.
  const autos = matched.filter((r) => r.trany!.startsWith('Auto'));
  const basis = autos.length ? autos : matched;
  const city = range(basis.map((r) => Number(r.city08)));
  const hwy = range(basis.map((r) => Number(r.highway08)));
  const comb = range(basis.map((r) => Number(r.comb08)));
  const drive = uniq(matched.map((r) => DRIVE[r.drive!] ?? r.drive!));
  const years = uniq(matched.map((r) => Number(r.year)));
  const missingYears: number[] = [];
  for (let y = car.years[0]; y <= car.years[1]; y++) if (!years.includes(y)) missingYears.push(y);

  derived[car.id] = {
    epaIds: matched.map((r) => Number(r.id)).sort((a, b) => a - b),
    years,
    mpg: { city, hwy, comb },
    drive,
    trans: uniq(matched.map((r) => r.trany!)),
    fuel: uniq(matched.map((r) => r.fuelType1!)),
    vclass: uniq(matched.map((r) => r.VClass!)),
  };

  const diffs: string[] = [];
  const [hc, hh] = v.mpg;
  if (hc < city[0] || hc > city[1]) diffs.push(`city mpg ${hc} → EPA ${city[0] === city[1] ? city[0] : city.join('–')}`);
  if (hh < hwy[0] || hh > hwy[1]) diffs.push(`highway mpg ${hh} → EPA ${hwy[0] === hwy[1] ? hwy[0] : hwy.join('–')}`);
  const claimed = v.drive;
  const notFound = claimed.filter((d) => !drive.includes(d));
  const extra = drive.filter((d) => !claimed.includes(d as 'FWD'));
  if (notFound.length) diffs.push(`drive ${notFound.join('/')} not in EPA data (EPA: ${drive.join('/')})`);
  if (extra.length) diffs.push(`EPA also lists ${extra.join('/')}`);
  if (missingYears.length) diffs.push(`no EPA record for ${missingYears.join(', ')} with this engine`);
  const fuel = uniq(matched.map((r) => r.fuelType1!));
  if (fuel.some((f) => f.startsWith('Premium'))) diffs.push(`EPA fuel: ${fuel.join(', ')}`);
  if (diffs.length) lines.push(`| ${car.id} | ${car.name} ${car.years[0]}–${String(car.years[1]).slice(2)} | ${diffs.join('; ')} |`);
}

mkdirSync('data/derived', { recursive: true });
writeJson('data/derived/epa.json', { source: EPA_URL, pulled: today(), cars: derived });

mkdirSync('reports', { recursive: true });
writeFileSync(
  'reports/epa-check.md',
  `# EPA check\n\nPulled ${today()} from [fueleconomy.gov](${EPA_URL}). ${checked} of ${cars.length} cars matched by make, model, years and engine; hybrids and other body styles were left out. MPG is compared against automatic versions where they exist.\n\n` +
    (lines.length ? `## Differences from the hand-entered values\n\n| Car | | What differs |\n| --- | --- | --- |\n${lines.join('\n')}\n` : 'No differences.\n') +
    (problems.length ? `\n## Not matched\n\n${problems.join('\n')}\n` : ''),
);
console.log(`Matched ${checked} of ${cars.length}. ${lines.length} with differences, ${problems.length} unmatched. See reports/epa-check.md.`);
