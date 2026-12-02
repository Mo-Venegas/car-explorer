// Reading the hand-written catalog from scripts, without the full build.
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import type { Car, Variant } from '../../src/schema.ts';
import { readJson } from './json.ts';

export function loadCars(): Car[] {
  return readdirSync('data/cars')
    .filter((f) => f.endsWith('.json'))
    .sort()
    .flatMap((f) => readJson<Car[]>(join('data/cars', f)));
}

export function yearsOf(c: Car): number[] {
  const out: number[] = [];
  for (let y = c.years[0]; y <= c.years[1]; y++) out.push(y);
  return out;
}

/** "3.5 V6" → { displ: 3.5, cylinders: 6, turbo: false }; "2.0T I4" → turbo. */
export function parseEngine(v: Variant): { displ: number; cylinders: number; turbo: boolean } | null {
  const m = v.engine?.match(/^(\d+(?:\.\d+)?)(T?)\s+[A-Z](\d+)$/);
  if (!m) return null;
  return { displ: Number(m[1]), turbo: m[2] === 'T', cylinders: Number(m[3]) };
}

export const today = () => new Date().toISOString().slice(0, 10);
