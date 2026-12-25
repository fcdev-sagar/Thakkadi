# Thakkadi

Free Indian legal calculators: limitation periods, court fees for Karnataka and other states, Karnataka stamp duty, consumer and DRT fees, money recovery, and IPC to BNS converters.
Live at https://thakkadi.in.

## Weekly official-source watch

A GitHub Actions workflow (`.github/workflows/source-watch.yml`) runs every Monday and can be started by hand from the Actions tab.
It fetches each official source listed in `src/data/verification.ts` and compares it with `scripts/source-watch/known-hashes.json`.
PDFs are compared by their bytes.
Web pages are compared by the normalised text or links of one region, because the full page changes on every visit.
The pages are listed in `scripts/source-watch/sources.ts`.

If a source changed, or could not be fetched, the workflow opens one GitHub issue with the label `source-changed`.
If an issue with that label is already open, it adds a comment instead.
The workflow has `issues: write` only and never edits the site.

When an issue appears:

1. Read each listed page and check the rates and rules against the calculators.
2. Fix the engine, its tests and the checked date in `src/data/verification.ts` if something changed.
3. Run `npm run source-watch:refresh`, review the diff, and commit `scripts/source-watch/known-hashes.json`.

To check by hand, run `npm run source-watch`.

Notes on the sources:

- `igr.karnataka.gov.in` and `dpal.karnataka.gov.in` send an incomplete certificate chain, so Node cannot verify them.
  The watcher adds the missing GlobalSign intermediate (`scripts/source-watch/certs/`) for hosts ending in `.karnataka.gov.in` only.
  Certificate checks stay on for every host.
  The intermediate expires on 23 June 2029.
- The India Code home page (`indiacode.gov.in`) does not serve a specific document, so it is not watched.
  India Code PDF links in `verification.ts` are watched.
- Links on thakkadi.in in `verification.ts` are our own pages, not official sources, so they are skipped.

## Open data

`public/data/` holds the court fee slabs and fixed fees, the stamp duty instruments and rates, and the limitation rules, as JSON and CSV.
The files are generated from the engine data.
Run `npm run export-open-data` after any rate change.
`npm test` fails if the committed files differ from what the script would write.

## Checks

```
npx tsc --noEmit -p .
npm run lint
npm test
npm run build
```

For changes to pages, follow `scripts/visual-review/README.txt`.
