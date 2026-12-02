// Unit tests for the script helpers (no browser needed).
import { test, expect } from '@playwright/test';
import { parseCsv } from '../scripts/lib/csv.ts';
import { formatJson } from '../scripts/lib/json.ts';
import { parseEngine } from '../scripts/lib/catalog.ts';

test('CSV: quotes, doubled quotes, commas and newlines inside fields, CRLF', () => {
  const rows = parseCsv('a,b,c\r\n1,"two, 2","say ""hi"""\r\n3,"multi\nline",\r\n');
  expect(rows).toEqual([
    { a: '1', b: 'two, 2', c: 'say "hi"' },
    { a: '3', b: 'multi\nline', c: '' },
  ]);
});

test('JSON formatting keeps plain arrays on one line and drops undefined', () => {
  expect(formatJson({ years: [2013, 2017], v: [{ hp: 1 }], gone: undefined, empty: [] })).toBe(
    '{\n  "years": [2013, 2017],\n  "v": [\n    {\n      "hp": 1\n    }\n  ],\n  "empty": []\n}\n',
  );
});

test('engine strings parse into size, cylinders and turbo', () => {
  const v = (engine: string) => ({ engine, hp: 1, tq: 1, drive: ['FWD' as const], z60: [5, 6] as [number, number], mpg: [20, 30] as [number, number] });
  expect(parseEngine(v('3.5 V6'))).toEqual({ displ: 3.5, cylinders: 6, turbo: false });
  expect(parseEngine(v('2.0T I4'))).toEqual({ displ: 2, cylinders: 4, turbo: true });
  expect(parseEngine(v('3.6 H6'))).toEqual({ displ: 3.6, cylinders: 6, turbo: false });
  expect(parseEngine(v('electric'))).toBeNull();
});
