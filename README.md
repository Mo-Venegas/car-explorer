# Car Explorer

A used-car search app. You filter a catalog of model generations and look at the results in several views: by role, gallery, speed, price vs speed, compare, table, and upkeep.

It ships as **one self-contained HTML file**: download [`releases/car_explorer_v4.html`](releases/car_explorer_v4.html) and double-click it. There's no server and no install. Everything works offline except the photos, which are hotlinked from Wikimedia Commons with credits.

![Gallery view: car photos with verdict, years, drive, 0-60, horsepower and price](media/gallery-dark.jpg)

| Price vs speed | Compare | Phone |
| --- | --- | --- |
| ![Price against 0-60 chart, each car a dot with its price range](media/price-vs-speed-dark.jpg) | ![Three cars side by side, best of each row in teal](media/compare-dark.jpg) | ![Gallery on a phone](media/phone-gallery-dark.jpg) |

Car photos in the screenshots and the app are from Wikimedia Commons, credited in the app.

## Status: early

- The catalog is **33 cars**, picked for one buyer's plan: midsize and full-size sedans and liftbacks, model years 2008 to 2021.
- That plan ships as a preset, *Mo's plan*. The **By role** view groups cars by its roles, and the detail card compares each car with the two cars that plan starts from (a Mazda3 and a Camaro). Making those reference cars configurable is future work.
- **Prices are hand-entered estimates** of Florida asking prices. Specs, 0–60 times and mpg are approximate published figures. Verdicts are judgment calls, not test results.
- Scripts already pull EPA fuel economy and NHTSA complaints, recalls and crash ratings into `data/derived/` and `reports/`. The app doesn't show that data yet; that's the next version.

## Getting started

You need [Node.js](https://nodejs.org) 24 or newer and git.

```bash
npm ci
npx playwright install chromium   # browser for the tests, once per machine
npm run check                     # typecheck plus all browser tests
npm run dev                       # live-reloading app at http://localhost:5173
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Validates the data, then serves the app with live reload while you edit |
| `npm run build` | Validates the data and builds `dist/index.html` |
| `npm test` | Builds, then runs the browser tests (including pixel-for-pixel parity with v3) |
| `npm run typecheck` | TypeScript checks across app, scripts and tests |
| `npm run check` | Both of the above; run it before calling a change done |
| `npm run release` | Builds and copies to `releases/car_explorer_vN.html`, N being the major version in `package.json` |
| `npm run pull:epa` | Downloads EPA fuel economy data and checks each car against it |
| `npm run pull:nhtsa` | Fetches NHTSA complaints, recalls and crash ratings for each car |
| `npm run discover` | Lists car models in the EPA data that the catalog doesn't cover yet |

To ship a new version, bump `"version"` in `package.json` (4.0.0 → 5.0.0), run `npm run check`, then `npm run release`. A release is never overwritten.

## How it fits together

```
data/            what the app knows; edited by hand or by scripts
  cars/<make>.json   one record per car (a model generation or part of one)
  makes.json         one entry per make (country of origin)
  presets/mo.json    the one preset so far: its roles and its two reference cars
  photos.json        Wikimedia Commons photos with credits
  derived/           written ONLY by the pull scripts; never edit by hand
  cars.schema.json   generated from src/schema.ts, for editor autocomplete
scripts/         build and data scripts (TypeScript, run directly by Node)
src/             the app: TypeScript modules and one stylesheet
  schema.ts          the data model (zod); the single source of truth
tests/           Playwright browser tests
releases/        every shipped car_explorer_vN.html, v1 to v4
reports/         what the pull and discover scripts found
docs/            where the data comes from, and what's worth adding
```

**Hand-edited data and script data never share a file.** The verdicts, notes and prices in `data/cars/` are judgment calls. Anything a script pulls from EPA or NHTSA goes into `data/derived/`, keyed by car id, so re-running a script can never overwrite research.

**The build validates everything.** `scripts/build-catalog.ts` checks every record against `src/schema.ts` and cross-checks ids, makes, photos and presets. It stops with a readable list of problems instead of shipping bad data, and prints the data size against a budget so bloat shows up early.

**Estimates stay labelled as estimates.** NHTSA complaint counts mostly reflect how many cars were sold, so they're never compared across models; problem years are scored within one model only.

**v4 is proven identical to v3.** v1 to v3 were single hand-written HTML files. v4 rebuilt the app as a real project, and the parity tests replay the same clicks in v3 and v4 and compare the pages and screenshots of every view, on desktop and phone.

## Tech choices

Mainstream, stable and well documented, so anyone can pick the project up.

- **TypeScript** for app, scripts and tests. Node 24 runs `.ts` files directly, so scripts need no compile step.
- **Vite** for the dev server and build, with `vite-plugin-singlefile` to inline everything into one HTML file.
- **zod** for the data model and validation, at build time only (it isn't shipped in the app).
- **Playwright** for browser tests.
- **No UI framework.** Views are plain functions that return HTML strings.

## Data sources

EPA [fueleconomy.gov](https://www.fueleconomy.gov), NHTSA's [public API](https://api.nhtsa.gov) and [Wikimedia Commons](https://commons.wikimedia.org). More in [`docs/data-sources.md`](docs/data-sources.md).

## How this was built

Designed and directed by Mo-Venegas, written with Claude (Anthropic's AI). It started as a written shortlist for my own next car, which I found too static, so it became an interactive page, then a filterable one, then this project. What I asked for in v4: "I'd want this app to scale well and be nicely compatible and kind of future proof for tech developments and other people working on it. Not latest stuff just good stuff." Claude wrote the code, the data scripts and the tests.

## License

MIT. Photos belong to their Wikimedia Commons authors under the licences credited in the app.
