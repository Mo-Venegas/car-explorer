# Data sources

Where Car Explorer's data comes from, and what's worth adding. Researched 2026-10-11. The rule throughout: script what can be scripted, cache raw downloads in `cache/`, and label estimates as estimates.

## In use

| Source | Gives us | Updated | Script |
| --- | --- | --- | --- |
| [EPA fuel economy data](https://www.fueleconomy.gov/feg/ws/index.shtml) (`vehicles.csv`, 50,000+ configurations, 1984 to next model year) | mpg, engine size and cylinders, turbo, transmission, drive, fuel grade, size class | As vehicles are certified (last file update 2026-09-29) | `npm run pull:epa`, `npm run discover` |
| [NHTSA complaints API](https://api.nhtsa.gov) | Every owner complaint per make/model/year, with crash/fire/injury flags, component, date and partial VIN | Daily | `npm run pull:nhtsa` |
| NHTSA recalls API | Recall campaigns per make/model/year | Daily | `npm run pull:nhtsa` |
| NHTSA 5-Star Safety Ratings API | Crash ratings per body style, plus complaint, recall and investigation counts | As tests are published | `npm run pull:nhtsa` |
| [NHTSA vPIC](https://vpic.nhtsa.dot.gov/api/) | Model names manufacturers register for upcoming model years | Continuously | `npm run discover` |
| Wikimedia Commons API | Freely licensed photos, credited | Continuously | v2 photo script (to be ported into `scripts/`) |

All are free US-government or Wikimedia sources, with no key or account and no scraping.

## Worth adding next

| Source | Gives us | Why | Effort |
| --- | --- | --- | --- |
| **NHTSA vPIC VIN decoding** | Engine code, displacement, hp and trim from the partial VINs already in each complaint (a 2014 Accord complaint VIN decodes to J35Y1, 278 hp, EX-L V6) | Splits complaints by engine within a generation, e.g. V6 vs 4-cylinder, without guessing | Small: one cached call per distinct VIN prefix |
| **NHTSA manufacturer communications (TSBs)** ([data.gov](https://catalog.data.gov/dataset/nhtsas-office-of-defects-investigation-odi-recalls-manufacturer-communications-flat-file)) | Every service bulletin a manufacturer sent dealers, by make/model/year, with a summary | The closest free thing to "known problems and their fixes", straight from the manufacturer. Powers the planned known-jobs list | Medium: large flat file, keyword matching |
| **EPA "My MPG"** | Real-world mpg reported by owners, per EPA vehicle id | Owner experience for fuel economy; small samples, so show the count | Small |
| **FRED used-car price index** ([CUSR0000SETA02](https://fred.stlouisfed.org/series/CUSR0000SETA02), monthly, BLS) | Market-wide used-car price trend | Lets the app age its price estimates ("estimated in 2026-10; used prices are down 4% since") instead of letting them silently go stale | Small: one CSV, no key |
| NHTSA complaint narratives | The owner's own words, already in the complaint data we pull | Owner experiences per year and component. Public domain, but show short excerpts only and say they're unverified | Small; the data is already cached |

## Prices: the honest picture

There is **no free, open source of used-car prices or listings** that allows building on it.

- KBB, Edmunds, CarGurus and Autotrader have no public API, and their terms forbid scraping.
- [Marketcheck](https://www.marketcheck.com/apis/pricing/) and [auto.dev](https://www.auto.dev/pricing) have free tiers (roughly 500 and 1,000 calls a month). Auto.dev's terms say the free tier is for evaluation and small-scale use, not production apps serving end users. Fine for occasionally spot-checking a price range; not a foundation for the catalog.
- So price ranges stay hand-entered estimates, dated, and aged with the FRED index. The planned listing checker compares a listing you paste against those ranges.

## Specs (hp, torque, 0–60)

EPA has no horsepower or torque. Options, best first:

1. **vPIC VIN decoding** gives hp for many engines (above).
2. **Wikipedia/Wikidata** generation pages list engines, outputs and years. The facts are free to use; write them in our own words and link the page.
3. Published road tests for 0–60, entered by hand and labeled approximate (as now).

## Reliability and owner experience

| Source | Use it for | Access |
| --- | --- | --- |
| NHTSA complaints, recalls, investigations, TSBs | Problem years, known failures, fixes | Free API and files (scripted) |
| [iSeeCars longevity study](https://www.iseecars.com/longest-lasting-cars-study) | Chance a model reaches 250,000 miles | Published figures typed in by hand, with citation; don't scrape |
| [RepairPal](https://repairpal.com/reliability) | Average yearly repair cost and severity | Same: by hand, cited |
| Owner forums, Reddit, long-term reviews | Failure modes and what owners say | Manual research, written up as separate notes. Reddit's API terms don't allow building a dataset from it |
| Consumer Reports, TrueDelta, J.D. Power | Survey reliability ratings | Paywalled or restricted; cite individual findings only |

## Keeping the catalog current

`npm run discover` compares the EPA data and NHTSA's model register against the catalog, and writes `reports/uncatalogued.md`:

- models not in the catalog at all
- models where some years are missing
- brand-new names registered for this or next model year that EPA hasn't listed yet

Run it every few months. EPA adds next year's cars from late summer, so autumn is a good time.
