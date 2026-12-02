// Finds cars the catalog doesn't cover yet, so new and missing models get
// noticed and can be queued for research. Writes reports/uncatalogued.md.
//
// Sources, both free and kept current by the US government:
//  - EPA fuel economy data: every car certified for sale, 1984 to next model year.
//  - NHTSA vPIC: model names manufacturers register, often before EPA lists them.
//
//   npm run discover                  passenger cars from 2005 on
//   npm run discover -- --since 2010  a different start year
//   npm run discover -- --all         include SUVs, pickups and vans
import { mkdirSync, writeFileSync } from 'node:fs';
import { loadCars, today } from './lib/catalog.ts';
import { parseCsv } from './lib/csv.ts';
import { cachedJson, cachedText } from './lib/fetch.ts';

const arg = (name: string) => {
  const i = process.argv.indexOf(name);
  return i > 0 ? process.argv[i + 1] : undefined;
};
const SINCE = Number(arg('--since') ?? 2005);
const ALL = process.argv.includes('--all');
const THIS_YEAR = new Date().getFullYear();

const NON_CARS = /sport utility|pickup|van|special purpose/i;
const key = (s: string) => s.toUpperCase().replace(/[^A-Z0-9]/g, '');

interface Model { make: string; model: string; years: Set<number>; classes: Set<string>; kinds: Set<string> }

const rows = parseCsv(await cachedText('https://www.fueleconomy.gov/feg/epadata/vehicles.csv', 'cache/epa/vehicles.csv', 7));
const models = new Map<string, Model>();
for (const r of rows) {
  const y = Number(r.year);
  if (y < SINCE) continue;
  if (!ALL && NON_CARS.test(r.VClass!)) continue;
  const base = r.baseModel || r.model!;
  const k = `${r.make}|${base}`;
  const m = models.get(k) ?? { make: r.make!, model: base, years: new Set(), classes: new Set(), kinds: new Set() };
  m.years.add(y);
  m.classes.add(r.VClass!.replace(/ - \dWD$/, ''));
  m.kinds.add(r.atvType === 'EV' ? 'EV' : /Hybrid/.test(r.atvType!) ? 'hybrid' : 'gas');
  models.set(k, m);
}

// What the catalog covers, by make and EPA base model.
const covered = new Map<string, Set<number>>();
for (const c of loadCars()) {
  for (const name of c.sourceNames?.epa ?? [c.model]) {
    const k = `${c.make}|${name}`;
    const ys = covered.get(k) ?? new Set<number>();
    for (let y = c.years[0]; y <= c.years[1]; y++) ys.add(y);
    covered.set(k, ys);
  }
}

const span = (ys: Iterable<number>) => {
  const s = [...ys].sort((a, b) => a - b);
  return s.length ? (s[0] === s.at(-1) ? `${s[0]}` : `${s[0]}–${s.at(-1)}`) : '';
};
/** [2005, 2006, 2007, 2021, 2022] → "2005–2007, 2021–2022" */
const ranges = (ys: number[]) => {
  const s = [...ys].sort((a, b) => a - b);
  const out: string[] = [];
  for (let i = 0; i < s.length; ) {
    let j = i;
    while (j + 1 < s.length && s[j + 1] === s[j]! + 1) j++;
    out.push(i === j ? `${s[i]}` : `${s[i]}–${s[j]}`);
    i = j + 1;
  }
  return out.join(', ');
};
const describe =(m: Model) => `${[...m.classes].join(', ').toLowerCase()}${m.kinds.has('gas') ? '' : ` (${[...m.kinds].join('/')} only)`}`;

const missing: Model[] = [];
const partial: [Model, number[]][] = [];
for (const [k, m] of models) {
  const have = covered.get(k);
  if (!have) missing.push(m);
  else {
    const gaps = [...m.years].filter((y) => !have.has(y));
    if (gaps.length) partial.push([m, gaps]);
  }
}

// Brand-new names: in NHTSA's register for this or next model year, but nowhere in the EPA data yet.
// The two agencies name things differently ("Mazda3" vs "3", "330i" vs "3 Series", "Supra" vs "GR Supra"),
// so compare against every EPA model and base-model name for the make, loosely.
const epaNames = new Map<string, Set<string>>();
for (const r of rows) {
  const make = key(r.make!);
  const s = epaNames.get(make) ?? new Set<string>();
  s.add(key(r.model!));
  if (r.baseModel) s.add(key(r.baseModel));
  epaNames.set(make, s);
}
const knownToEpa = (make: string, model: string) => {
  const names = epaNames.get(key(make));
  if (!names) return false;
  const k = key(model).replace(new RegExp(`^${key(make)}`), '') || key(model);
  return [...names].some((e) => e === k || e.includes(k) || k.includes(e));
};
const recentMakes = [...new Set([...models.values()].filter((m) => [...m.years].some((y) => y >= THIS_YEAR - 1)).map((m) => m.make))].sort();
const fresh: string[] = [];
for (const make of recentMakes) {
  for (const year of [THIS_YEAR, THIS_YEAR + 1]) {
    const r = await cachedJson<{ Results: { Model_Name: string }[] }>(
      `https://vpic.nhtsa.dot.gov/api/vehicles/GetModelsForMakeYear/make/${encodeURIComponent(make)}/modelyear/${year}/vehicletype/passenger%20car?format=json`,
      `cache/vpic/models_${key(make)}_${year}.json`,
    );
    for (const { Model_Name } of r?.Results ?? []) {
      if (!knownToEpa(make, Model_Name)) fresh.push(`- ${make} ${Model_Name} (${year})`);
    }
  }
}

const byMake = new Map<string, Model[]>();
for (const m of missing) byMake.set(m.make, [...(byMake.get(m.make) ?? []), m]);
const sections = [...byMake]
  .sort(([a], [b]) => a.localeCompare(b))
  .map(([make, ms]) => `### ${make}\n\n${ms.sort((a, b) => a.model.localeCompare(b.model)).map((m) => `- ${m.model}, ${span(m.years)}: ${describe(m)}`).join('\n')}`);

mkdirSync('reports', { recursive: true });
writeFileSync(
  'reports/uncatalogued.md',
  `# Cars not in the catalog yet\n\nGenerated ${today()} by \`npm run discover\` from the EPA fuel economy data and NHTSA's vPIC model register. ${ALL ? 'All vehicle types' : 'Passenger cars only (no SUVs, pickups or vans)'}, model years ${SINCE} on.\n\n` +
    `**${missing.length} models** aren't in the catalog at all, and **${partial.length}** are only partly covered.\n\n` +
    (fresh.length ? `## New names not yet in the EPA data\n\nRegistered with NHTSA for ${THIS_YEAR} or ${THIS_YEAR + 1}. Some will be trims or naming variants of models already listed.\n\n${[...new Set(fresh)].join('\n')}\n\n` : '') +
    `## Partly covered\n\nThe catalog has some years of these, but not all the years EPA lists.\n\n${partial
      .sort(([a], [b]) => a.make.localeCompare(b.make) || a.model.localeCompare(b.model))
      .map(([m, gaps]) => `- ${m.make} ${m.model}: EPA has ${span(m.years)}; not covered: ${ranges(gaps)}`)
      .join('\n')}\n\n` +
    `## Not in the catalog\n\n${sections.join('\n\n')}\n`,
);
console.log(`${missing.length} models not in the catalog, ${partial.length} partly covered, ${new Set(fresh).size} new names not yet in EPA data. See reports/uncatalogued.md.`);
