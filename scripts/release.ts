// Copies the built app to releases/car_explorer_vN.html, where N is the
// major version in package.json. Bump the version for each shipped build;
// an existing release is never overwritten unless you pass --force.
import { copyFileSync, existsSync, statSync } from 'node:fs';
import { readJson } from './lib/json.ts';

const { version } = readJson<{ version: string }>('package.json');
const n = version.split('.')[0];
const target = `releases/car_explorer_v${n}.html`;

if (existsSync(target) && !process.argv.includes('--force')) {
  console.error(`${target} already exists. Bump "version" in package.json for a new release, or pass --force to replace it.`);
  process.exit(1);
}
copyFileSync('dist/index.html', target);
console.log(`Released ${target} (${(statSync(target).size / 1024).toFixed(1)} KB).`);
