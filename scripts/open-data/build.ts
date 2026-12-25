import { AD_VALOREM_SLABS } from '../../src/lib/court-fee/constants/slabs';
import { SUIT_GROUPS, SUIT_TYPES } from '../../src/lib/court-fee/constants/suit-categories';
import { INSTRUMENTS } from '../../src/lib/stamp-duty/constants/instruments';
import {
  CESS_PERCENT, CONVEYANCE_RATE_PAISE_PER_HUNDRED, FAMILY_DUTY, FIRST_SALE_FLAT_BANDS,
  REGISTRATION_FEE_EFFECTIVE_DATE, REGISTRATION_FEE_RUPEES_PER_THOUSAND, SURCHARGE_PERCENT,
} from '../../src/lib/stamp-duty/constants/rates';
import { LIMITATION_RULES } from '../../src/data/limitation-rules';
import { VERIFICATION, type ToolId } from '../../src/data/verification';
import { DOCUMENT_MANIFEST } from '../../src/data/laws/documents-manifest';

type Cell = string | number | boolean | null;
type Row = Record<string, Cell>;

interface Dataset {
  readonly file: string;
  readonly tool: ToolId;
  readonly about: string;
  readonly rows: readonly Row[];
}

/** The official copy of each law. For limitation the checked sources are our own library pages, so the India Code and Supreme Court links are used. */
function officialSources(tool: ToolId): { label: string; url: string }[] {
  if (tool !== 'limitation') return VERIFICATION[tool].sources.map((s) => ({ label: s.label, url: s.url }));
  return DOCUMENT_MANIFEST.filter((d) => d.actId === 'limitation-act-1963' || d.actId === 'sc-rules-2013').map((d) => ({
    label: d.label.replace(/ \(PDF\)$/, ''), url: d.provenance.sourceUrl,
  }));
}

const percent = (value: number) => Number((value * 100).toFixed(4));
const group = (id: string) => SUIT_GROUPS.find((g) => g.id === id)?.label ?? id;

function courtFeeDatasets(): Dataset[] {
  const tiers = SUIT_TYPES.flatMap((suit) =>
    (suit.fixedTiers ?? []).map((tier): Row => ({
      suit_type_id: suit.id, section: suit.section, value_from: tier.min, value_to: tier.max, fee_rupees: tier.fee,
    })),
  );
  return [
    {
      file: 'court-fee-slabs', tool: 'court-fee',
      about: 'Karnataka ad valorem court fee, Schedule I Article 1. Fee = base_fee + rate x (value - threshold), for a value inside the slab.',
      rows: AD_VALOREM_SLABS.map((s): Row => ({
        slab: s.number, slab_label: s.label, value_from: s.min, value_to: s.max, threshold: s.threshold,
        rate: s.rate, rate_percent: percent(s.rate), base_fee_rupees: s.baseFee,
      })),
    },
    {
      file: 'court-fee-suit-types', tool: 'court-fee',
      about: 'Every suit type the court fee calculator supports, with how its fee is worked out. Fixed fees are in fixed_amount_rupees; value bands are in court-fee-fixed-tiers.',
      rows: SUIT_TYPES.map((s): Row => ({
        id: s.id, group: group(s.group), label: s.label, section: s.section, fee_method: s.feeMethod,
        fraction: s.fraction ?? null, fixed_amount_rupees: s.fixedAmount ?? null, fee_cap_rupees: s.feeCap ?? null,
        minimum_value: s.minimumValue ?? null, value_basis: s.valueBasis,
      })),
    },
    {
      file: 'court-fee-fixed-tiers', tool: 'court-fee',
      about: 'Fixed court fees that depend on the value band of the suit. value_to is empty for the top band.',
      rows: tiers,
    },
  ];
}

function stampDatasets(): Dataset[] {
  const addOns: Row[] = [
    { item: 'conveyance_rate', place: null, value: CONVEYANCE_RATE_PAISE_PER_HUNDRED / 100, unit: 'percent of value', note: 'Art. 20(1). Five percent of the value. The value is not rounded to Rs 100.' },
    ...FIRST_SALE_FLAT_BANDS.map((band): Row => ({
      item: 'first_sale_flat_rate', place: null, value: band.ratePaisePerHundred / 100, unit: 'percent of whole value',
      note: `Art. 20(2A), first sale of a flat or apartment, value up to Rs ${band.upTo}.`,
    })),
    { item: 'additional_duty_cess', place: null, value: CESS_PERCENT, unit: 'percent of stamp duty', note: 'Section 3B(1).' },
    ...Object.entries(SURCHARGE_PERCENT).map(([place, value]): Row => ({
      item: 'surcharge', place, value, unit: 'percent of stamp duty', note: 'Greater Bengaluru, city and town: 2 percent. Village: 3 percent.',
    })),
    ...Object.entries(FAMILY_DUTY).map(([place, value]): Row => ({
      item: 'family_fixed_duty', place: `tier_${place}`, value, unit: 'rupees', note: 'Gift, release and settlement between family members.',
    })),
    { item: 'registration_fee', place: null, value: REGISTRATION_FEE_RUPEES_PER_THOUSAND / 10, unit: 'percent of value', note: `In force from ${REGISTRATION_FEE_EFFECTIVE_DATE}.` },
  ];
  return [
    {
      file: 'stamp-duty-instruments', tool: 'stamp-duty',
      about: 'Karnataka stamp duty by kind of document: the article, how duty is worked out, the rate or fixed amount, and whether additional duty, surcharge and the registration fee apply. Lease term bands and power of attorney amounts are in the calculator code and are not in this file.',
      rows: INSTRUMENTS.map((i): Row => ({
        id: i.id, category: i.category, label: i.label, article: i.section, family_article: i.familySection ?? null,
        duty_method: i.dutyMethod, rate_percent: i.ratePaisePerHundred === undefined ? null : i.ratePaisePerHundred / 100,
        minimum_duty_rupees: i.minimumDuty ?? null, minimum_applies_up_to_value: i.minimumDutyUpToValue ?? null,
        fixed_duty_rupees: i.fixedDuty ?? null, per_share_urban_rupees: i.perShare?.urban ?? null, per_share_other_rupees: i.perShare?.other ?? null,
        first_sale_flat_rates_may_apply: i.firstSaleFlatBands ?? false, family_concession: i.familyKind ?? null,
        additional_duty: i.cess, surcharge: i.surcharge, registration_fee: i.registrationFee,
      })),
    },
    { file: 'stamp-duty-rates', tool: 'stamp-duty', about: 'Rates shared by many documents: the flat sale rate, first-sale flat rates, additional duty, surcharge, family fixed duty and the registration fee.', rows: addOns },
  ];
}

function limitationDatasets(): Dataset[] {
  return [{
    file: 'limitation-rules', tool: 'limitation',
    about: 'Time limits after a judgment: appeal, review, revision, SLP, curative petition and execution. limitation_days and limitation_years are empty when there is no fixed period.',
    rows: LIMITATION_RULES.map((r): Row => ({
      id: r.id, version: r.version, case_type: r.caseType, from_court: r.fromCourt, action: r.action, to_court: r.toCourt,
      limitation_days: r.limitationDays, limitation_years: r.limitationYears ?? null, no_fixed_period: r.noFixedPeriod ?? null,
      counted_from: r.countedFrom ?? null, starts_from_certificate: r.startsFromCertificate ?? false,
      copy_exclusion_allowed: r.copyExclusionAllowed, law_reference: r.lawReference, section: r.section ?? null,
      judgment_types: r.applicableJudgmentTypes.join('|'), alternative_group: r.alternativeGroup ?? null,
      confidence: r.confidenceLevel, state_note: r.stateNote ?? null, additional_notes: r.additionalNotes ?? null,
    })),
  }];
}

export function csvCell(value: Cell): string {
  if (value === null) return '';
  const text = String(value);
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export function toCsv(rows: readonly Row[]): string {
  const columns = Object.keys(rows[0] ?? {});
  return `${[columns.join(','), ...rows.map((row) => columns.map((c) => csvCell(row[c])).join(','))].join('\n')}\n`;
}

const TOOL_NAMES: Record<'court-fee' | 'limitation' | 'stamp-duty', string> = { 'court-fee': 'Karnataka court fees', limitation: 'Limitation periods', 'stamp-duty': 'Karnataka stamp duty' };

const OPEN_DATA_COVERS: Record<'court-fee' | 'limitation' | 'stamp-duty', string> = {
  'court-fee':
    'Schedule I Article 1 ad valorem slabs, supported suit types and valuation bases, and value-band fixed fee tiers (probate brackets, Schedule II petition/caveat fees, and refund rules are in the calculator code rather than these tables)',
  limitation:
    'Post-judgment limitation rules across 12 court levels: appeals, review, revision, Special Leave Petitions, curative petitions, and execution of decrees (pre-suit limitation articles, cheque bounce, consumer, written statement, and arbitration timelines are in the calculator code rather than this table)',
  'stamp-duty':
    'Supported Karnataka instruments with their stamp-duty calculation methods and rates, plus shared conveyance, first-sale flat, additional duty (cess), surcharge, family concession, and registration-fee rates (lease term bands and power-of-attorney brackets are in the calculator code rather than these tables)',
};

function readme(datasets: readonly Dataset[]): string {
  const sections = (Object.keys(TOOL_NAMES) as (keyof typeof TOOL_NAMES)[]).map((tool) => {
    const record = VERIFICATION[tool];
    return [
      `## ${TOOL_NAMES[tool]}`,
      '',
      `Checked against the official text on ${record.checkedOn}.`,
      `Covers: ${OPEN_DATA_COVERS[tool]}.`,
      '',
      'Official source:',
      '',
      ...officialSources(tool).map((s) => `- ${s.label}: ${s.url}`),
      '',
      'Files:',
      '',
      ...datasets.filter((d) => d.tool === tool).flatMap((d) => [`- \`${d.file}.json\` and \`${d.file}.csv\`. ${d.about}`]),
      '',
    ].join('\n');
  });
  return [
    '# Thakkadi open data',
    '',
    'These files are the numbers the Thakkadi calculators use, exported from the calculator code.',
    'Each table comes as JSON and as CSV with the same rows.',
    'Rupee amounts are whole rupees.',
    'The files are generated.',
    'Do not edit them by hand.',
    'Run `npm run export-open-data` to rebuild them.',
    '',
    'Thakkadi is not legal advice.',
    'Check any number against the official source before you rely on it.',
    'To report a wrong number, use https://thakkadi.in/feedback.',
    '',
    ...sections,
  ].join('\n');
}

/** Every file in public/data, as file name to text. */
export function buildOpenData(): Record<string, string> {
  const datasets = [...courtFeeDatasets(), ...stampDatasets(), ...limitationDatasets()];
  const files: Record<string, string> = { 'README.md': `${readme(datasets)}` };
  for (const d of datasets) {
    const record = VERIFICATION[d.tool];
    files[`${d.file}.csv`] = toCsv(d.rows);
    files[`${d.file}.json`] = `${JSON.stringify({
      dataset: d.file, about: d.about, checkedOn: record.checkedOn,
      officialSources: officialSources(d.tool), rows: d.rows,
    }, null, 2)}\n`;
  }
  return files;
}
