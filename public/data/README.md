# Thakkadi open data

These files are the numbers the Thakkadi calculators use, exported from the calculator code.
Each table comes as JSON and as CSV with the same rows.
Rupee amounts are whole rupees.
The files are generated.
Do not edit them by hand.
Run `npm run export-open-data` to rebuild them.

Thakkadi is not legal advice.
Check any number against the official source before you rely on it.
To report a wrong number, use https://thakkadi.in/feedback.

## Karnataka court fees

Checked against the official text on 2026-12-10.
Covers: Schedule I Article 1 ad valorem slabs, supported suit types and valuation bases, and value-band fixed fee tiers (probate brackets, Schedule II petition/caveat fees, and refund rules are in the calculator code rather than these tables).

Official source:

- Karnataka Court Fees and Suits Valuation Act, 1958 (consolidated copy, Karnataka Law Department): https://dpal.karnataka.gov.in/storage/pdf-files/16%20of%201958%20(E).pdf

Files:

- `court-fee-slabs.json` and `court-fee-slabs.csv`. Karnataka ad valorem court fee, Schedule I Article 1. Fee = base_fee + rate x (value - threshold), for a value inside the slab.
- `court-fee-suit-types.json` and `court-fee-suit-types.csv`. Every suit type the court fee calculator supports, with how its fee is worked out. Fixed fees are in fixed_amount_rupees; value bands are in court-fee-fixed-tiers.
- `court-fee-fixed-tiers.json` and `court-fee-fixed-tiers.csv`. Fixed court fees that depend on the value band of the suit. value_to is empty for the top band.

## Limitation periods

Checked against the official text on 2026-12-10.
Covers: Post-judgment limitation rules across 12 court levels: appeals, review, revision, Special Leave Petitions, curative petitions, and execution of decrees (pre-suit limitation articles, cheque bounce, consumer, written statement, and arbitration timelines are in the calculator code rather than this table).

Official source:

- The Limitation Act, 1963: https://indiacode.gov.in
- Supreme Court Rules, 2013: https://www.sci.gov.in/supreme-court-rules-2013/

Files:

- `limitation-rules.json` and `limitation-rules.csv`. Time limits after a judgment: appeal, review, revision, SLP, curative petition and execution. limitation_days and limitation_years are empty when there is no fixed period.

## Karnataka stamp duty

Checked against the official text on 2026-12-10.
Covers: Supported Karnataka instruments with their stamp-duty calculation methods and rates, plus shared conveyance, first-sale flat, additional duty (cess), surcharge, family concession, and registration-fee rates (lease term bands and power-of-attorney brackets are in the calculator code rather than these tables).

Official source:

- Karnataka Stamp Act, 1957 (DPAL consolidated up to Act 30 of 2025): https://dpal.karnataka.gov.in/uploads/media_to_upload1795258890.pdf
- Registration fee notification RD/46/MNMU/2025 (Stamps and Registration Department): https://igr.karnataka.gov.in/storage/pdf-files/RegistrationFee.pdf

Files:

- `stamp-duty-instruments.json` and `stamp-duty-instruments.csv`. Karnataka stamp duty by kind of document: the article, how duty is worked out, the rate or fixed amount, and whether additional duty, surcharge and the registration fee apply. Lease term bands and power of attorney amounts are in the calculator code and are not in this file.
- `stamp-duty-rates.json` and `stamp-duty-rates.csv`. Rates shared by many documents: the flat sale rate, first-sale flat rates, additional duty, surcharge, family fixed duty and the registration fee.
