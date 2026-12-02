// Stage 2, step 4: complaints, recalls and 5-star crash ratings from NHTSA
// (api.nhtsa.gov, free, no key; complaints are added daily).
// Writes data/derived/nhtsa.json and reports/nhtsa-summary.md.
//
// Problem years are scored WITHIN one model only (the project's
// reliability rules). Raw counts are never compared across models, because
// they mostly reflect how many were sold.
//
//   npm run pull:nhtsa              uses cached responses under 30 days old
//   npm run pull:nhtsa -- --refresh fetches everything again
import { mkdirSync, writeFileSync } from 'node:fs';
import type { Car } from '../src/schema.ts';
import { loadCars, today, yearsOf } from './lib/catalog.ts';
import { cachedJson } from './lib/fetch.ts';
import { writeJson } from './lib/json.ts';

const API = 'https://api.nhtsa.gov';
const THIS_YEAR = new Date().getFullYear();
/** Count complaints filed within this many years of each model year, so older years don't win just by being older. */
const MAX_WINDOW = 5;

interface Complaint {
  odiNumber: number;
  crash: boolean;
  fire: boolean;
  numberOfInjuries: number;
  numberOfDeaths: number;
  dateComplaintFiled: string; // MM/DD/YYYY
  components: string;
}
interface Recall { NHTSACampaignNumber: string; Component: string }

const q = encodeURIComponent;
const key = (s: string) => s.toUpperCase().replace(/[^A-Z0-9]/g, '');
const cachePath = (kind: string, ...parts: (string | number)[]) => `cache/nhtsa/${kind}/${parts.map((p) => key(String(p))).join('_')}.json`;

/** NHTSA's own model names for a make and year, e.g. Lexus 2015 → ES350, ES, ES300H… */
async function nhtsaModels(make: string, year: number, issueType: 'c' | 'r'): Promise<string[]> {
  const r = await cachedJson<{ results: { model: string }[] }>(
    `${API}/products/vehicle/models?modelYear=${year}&make=${q(make)}&issueType=${issueType}`,
    cachePath('models', make, year, issueType),
  );
  return [...new Set((r?.results ?? []).map((x) => x.model))];
}

/** Names that are this model: an exact match, or the model plus a number (ES → ES350). Hybrids ("ES300H") are left out. */
async function resolveNames(car: Car, year: number, issueType: 'c' | 'r'): Promise<string[]> {
  if (car.sourceNames?.nhtsa) return car.sourceNames.nhtsa;
  const want = key(car.model);
  return (await nhtsaModels(car.make, year, issueType)).filter((m) => {
    const k = key(m);
    return k === want || (k.startsWith(want) && /^\d+$/.test(k.slice(want.length)));
  });
}

const topComponent = (c: string) => c.split(':')[0]!.trim();

interface YearData {
  names: string[];
  complaints: number;
  /** Complaints filed within the window (unweighted). */
  inWindow: number;
  /** Severity-weighted complaints filed within the window, with recall-covered issues counted at half weight. */
  score: number;
  severe: number;
  recalls: number;
  top: [string, number][];
  safety: { desc: string; overall: string; front: string; side: string; rollover: string }[];
  /** null when the year can't be scored: too few years to compare, or a gap in NHTSA's data. */
  flag?: 'good' | 'watch' | 'avoid' | null;
  ratio?: number;
  /** Far fewer complaints than the model's other years: most likely missing from NHTSA's data. */
  gap?: boolean;
}

const median = (xs: number[]) => {
  const s = [...xs].sort((a, b) => a - b);
  return s.length ? s[Math.floor(s.length / 2)]! : 0;
};

async function yearData(car: Car, year: number, window: number): Promise<YearData> {
  const names = await resolveNames(car, year, 'c');
  const complaints = new Map<number, Complaint>();
  for (const n of names) {
    const r = await cachedJson<{ results: Complaint[] }>(
      `${API}/complaints/complaintsByVehicle?make=${q(car.make)}&model=${q(n)}&modelYear=${year}`,
      cachePath('complaints', car.make, n, year),
    );
    for (const c of r?.results ?? []) complaints.set(c.odiNumber, c);
  }

  const recallNames = await resolveNames(car, year, 'r');
  const recalls = new Map<string, Recall>();
  for (const n of recallNames) {
    const r = await cachedJson<{ results: Recall[] }>(
      `${API}/recalls/recallsByVehicle?make=${q(car.make)}&model=${q(n)}&modelYear=${year}`,
      cachePath('recalls', car.make, n, year),
    );
    for (const x of r?.results ?? []) recalls.set(x.NHTSACampaignNumber, x);
  }
  const recalled = new Set([...recalls.values()].map((r) => topComponent(r.Component)));

  let score = 0, severe = 0, inWindow = 0;
  const byComponent = new Map<string, number>();
  for (const c of complaints.values()) {
    const parts = c.components.split(',').map(topComponent);
    for (const p of new Set(parts)) byComponent.set(p, (byComponent.get(p) ?? 0) + 1);
    const hurt = c.numberOfInjuries > 0 || c.numberOfDeaths > 0;
    if (c.crash || c.fire || hurt) severe++;
    const filedYear = Number(c.dateComplaintFiled.slice(-4));
    if (filedYear > year + window - 1) continue;
    inWindow++;
    let w = 1 + (c.crash || c.fire ? 2 : 0) + (hurt ? 3 : 0);
    if (parts.some((p) => recalled.has(p))) w *= 0.5;
    score += w;
  }
  const top = [...byComponent].filter(([k]) => k !== 'UNKNOWN OR OTHER').sort((a, b) => b[1] - a[1]).slice(0, 3);

  const safety: YearData['safety'] = [];
  for (const n of names.slice(0, 1)) {
    const list = await cachedJson<{ Results: { VehicleDescription: string; VehicleId: number }[] }>(
      `${API}/SafetyRatings/modelyear/${year}/make/${q(car.make)}/model/${q(n)}`,
      cachePath('ratings', car.make, n, year),
    );
    for (const v of list?.Results ?? []) {
      const d = await cachedJson<{ Results: Record<string, string>[] }>(`${API}/SafetyRatings/VehicleId/${v.VehicleId}`, cachePath('rating', v.VehicleId));
      const r = d?.Results[0];
      if (r) safety.push({ desc: v.VehicleDescription, overall: r.OverallRating!, front: r.OverallFrontCrashRating!, side: r.OverallSideCrashRating!, rollover: r.RolloverRating! });
    }
  }
  return { names, complaints: complaints.size, inWindow, score: Math.round(score * 10) / 10, severe, recalls: recalls.size, top, safety };
}

/** Each year against the median of the same model's other years. Thresholds are heuristics; tune them with care. */
function flagYears(years: Record<number, YearData>): void {
  const all = Object.values(years);
  // NHTSA's API occasionally returns almost nothing for a year that clearly had complaints
  // (2014 Camry: 14, between 301 and 271). Leave those out rather than call them clean.
  // Only years with normal neighbours on both sides count: a model's first and last years,
  // and 2020, often really did sell far fewer cars.
  const ys = Object.keys(years).map(Number).sort((a, b) => a - b);
  for (const y of ys) {
    const prev = years[y - 1], next = years[y + 1];
    if (prev && next && Math.min(prev.inWindow, next.inWindow) >= 20 && years[y]!.inWindow < 0.2 * Math.min(prev.inWindow, next.inWindow)) years[y]!.gap = true;
  }
  const scored = all.filter((y) => !y.gap);
  for (const y of all) y.flag = null;
  if (scored.length < 3) return;
  const med = median(scored.map((y) => y.score));
  for (const y of scored) {
    const ratio = med > 0 ? y.score / med : y.score > 0 ? Infinity : 1;
    y.ratio = Number.isFinite(ratio) ? Math.round(ratio * 100) / 100 : 99;
    // An absolute floor keeps a handful of complaints from flagging a year.
    if (ratio >= 2 && y.score - med >= 15) y.flag = 'avoid';
    else if (ratio >= 1.4 && y.score - med >= 8) y.flag = 'watch';
    else y.flag = 'good';
  }
}

// Group cars into model families (all Accords, all Camrys…) so years can be compared within one model.
const families = new Map<string, { car: Car; years: Set<number>; ids: string[] }>();
for (const car of loadCars()) {
  const k = `${car.make}|${car.model}`;
  const f = families.get(k) ?? { car, years: new Set<number>(), ids: [] };
  for (const y of yearsOf(car)) f.years.add(y);
  f.ids.push(car.id);
  families.set(k, f);
}

const out: Record<string, unknown> = {};
const warnings: string[] = [];
const rawCounts: [string, number][] = [];
const tables: string[] = [];

for (const [famKey, fam] of families) {
  const years = [...fam.years].sort((a, b) => a - b);
  const window = Math.max(1, Math.min(MAX_WINDOW, ...years.map((y) => THIS_YEAR - y)));
  process.stdout.write(`${famKey} ${years[0]}–${years.at(-1)} `);
  const data: Record<number, YearData> = {};
  for (const y of years) {
    data[y] = await yearData(fam.car, y, window);
    process.stdout.write('.');
    if (!data[y].names.length) warnings.push(`- ${famKey.replace('|', ' ')} ${y}: no complaints under any matching name. Either none were filed, or NHTSA uses a different name (then add \`sourceNames.nhtsa\`).`);
    rawCounts.push([`${famKey.replace('|', ' ')} ${y}`, data[y].complaints]);
  }
  console.log();
  flagYears(data);
  for (const y of years) {
    const d = data[y]!;
    if (d.gap) warnings.push(`- ${famKey.replace('|', ' ')} ${y}: only ${d.complaints} complaints under ${d.names.join(', ')}, far below this model's other years. Probably missing from NHTSA's API; left out of scoring.`);
  }
  out[famKey] = { cars: fam.ids, window, years: data };
  tables.push(
    `### ${famKey.replace('|', ' ')}\n\nComplaints counted within ${window} year(s) of each model year. Cars: ${fam.ids.join(', ')}.\n\n| Year | Flag | Score vs median | Complaints (all time) | Severe | Recalls | Top components | Overall stars |\n| --- | --- | --- | --- | --- | --- | --- | --- |\n` +
      years
        .map((y) => {
          const d = data[y]!;
          const stars = [...new Set(d.safety.map((s) => s.overall))].join('/') || '–';
          return `| ${y} | ${d.gap ? 'data gap' : (d.flag ?? 'too few years')} | ${d.ratio ?? '–'}× | ${d.complaints} | ${d.severe} | ${d.recalls} | ${d.top.map(([c, n]) => `${c.toLowerCase()} (${n})`).join(', ')} | ${stars} |`;
        })
        .join('\n'),
  );
}

mkdirSync('data/derived', { recursive: true });
writeJson('data/derived/nhtsa.json', { source: API, pulled: today(), maxWindowYears: MAX_WINDOW, models: out });

const top5 = rawCounts.sort((a, b) => b[1] - a[1]).slice(0, 5);
mkdirSync('reports', { recursive: true });
writeFileSync(
  'reports/nhtsa-summary.md',
  `# NHTSA summary\n\nPulled ${today()} from [api.nhtsa.gov](${API}).\n\n` +
    `**How to read this.** Each year is scored only against the same model's other years in the catalog. The score weights a complaint 1, plus 2 for a crash or fire, plus 3 for injuries or deaths. Complaints in a component that has a recall count half, because a free fix exists. A year is flagged *watch* at 1.4× the model's median score, or *avoid* at 2×, with an absolute floor so a handful of complaints can't trigger a flag. Models with fewer than three years can't be scored. Launch and final years often sell less, so read flags as a prompt to look closer, not a verdict.\n\n` +
    `## Highest raw complaint counts\n\nThese are not comparable across models: popular cars collect more complaints simply because more were sold.\n\n${top5.map(([k, n], i) => `${i + 1}. ${k}: ${n}`).join('\n')}\n\n` +
    (warnings.length ? `## Check these\n\n${warnings.join('\n')}\n\n` : '') +
    `## By model\n\n${tables.join('\n\n')}\n`,
);
console.log(`Done. ${families.size} models. See reports/nhtsa-summary.md${warnings.length ? ` (${warnings.length} warnings)` : ''}.`);
