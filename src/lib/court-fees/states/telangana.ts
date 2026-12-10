import type { StateCourtFees } from '../types';
import { apTsCommonRefunds, apTsFilings } from './ap-ts-common';
import { prov, type Source } from './helpers';
import { AP_TS_SCALE } from './scales';

const ACT: Source = {
  label: 'Telangana Court-fees and Suits Valuation Act 1956 (India Code)',
  url: 'https://indiacode.gov.in/server/api/core/bitstreams/f774a3f6-670a-47e8-960c-0cae670206a8/content',
};
const ACT_2020: Source = {
  label: 'Telangana Act 17 of 2020 with G.O.Ms.No.34 (High Court circular)',
  url: 'https://tshc.gov.in/documents/splofficer_2_2020_09_25_11_55_01.pdf',
};

export const TELANGANA: StateCourtFees = {
  slug: 'telangana',
  name: 'Telangana',
  published: true,
  verificationId: 'court-fee-telangana',
  law: {
    name: 'Andhra Pradesh Court-fees and Suits Valuation Act, 1956, as adapted for Telangana',
    summary:
      'Telangana uses the 1956 Court-fees and Suits Valuation Act, adapted for the state on 1 June 2016. The fee numbers match Andhra Pradesh.',
  },
  metaTitle: 'Telangana Court Fee Calculator and Fee Chart',
  metaDescription:
    'Work out court fees in Telangana for a plaint, appeal or common filing. Full fee chart, worked examples and refund rules, checked against the law.',
  firstLine:
    'Court fees in Telangana follow the 1956 Act as adapted for the state. The fee is Rs. 3,426 at Rs. 1 lakh, then Rs. 100 for each Rs. 10,000 or part above that.',
  rounding: {
    mode: 'none',
    text: 'Each step counts "or part thereof", so the value is rounded up to the top of its step. The Act does not say how paise are rounded, so this calculator shows the exact amount.',
  },
  scales: { main: AP_TS_SCALE },
  mainScale: 'main',
  mainScaleTitle: 'Plaint and appeal fee (Schedule I, Article 1(c))',
  mainScaleProvenance: prov(
    'Schedule I, Article 1(c)',
    'Plaint scale substituted by A.P. Act XVII of 1958; adapted for Telangana on 1 June 2016',
    ACT,
    'official',
    'Read in the consolidated text of the Act, which includes Telangana Act 17 of 2020. Changes after November 2020 were not searched in the state Gazette.',
  ),
  filings: apTsFilings(ACT),
  refunds: [
    ...apTsCommonRefunds(ACT),
    {
      id: 'section-66a',
      event: 'Settlement through section 89 of the Code of Civil Procedure, or any refund above',
      fraction: [1, 1],
      text: 'The full fee comes back, by certificate or by bank transfer. Telangana Act 17 of 2020 replaced section 66-A. It also allows fees to be paid by e-challan, NEFT and RTGS.',
      provenance: prov('Section 66-A (replaced)', '21 September 2020', ACT_2020, 'official'),
    },
  ],
  traps: [
    {
      title: 'There is no maximum fee',
      text: 'Above Rs. 1 lakh the fee rises by Rs. 100 for each Rs. 10,000 or part, with no ceiling. A claim of Rs. 1 crore pays Rs. 1,02,426.',
    },
    {
      title: 'Part of a step counts as a whole step',
      text: 'A claim of Rs. 1,00,001 pays Rs. 3,526, not Rs. 3,426. Each step is charged in full once you pass its start.',
    },
    {
      title: 'Telangana uses the same numbers as Andhra Pradesh',
      text: 'The Act was adapted for Telangana on 1 June 2016 and no fee was changed. The two state texts differ only in spacing and footnotes.',
    },
    {
      title: 'Section 66-A was replaced in 2020',
      text: 'Telangana Act 17 of 2020, in force from 21 September 2020, replaced section 66-A. It allows fees to be paid by e-challan, NEFT and RTGS, and refunds by bank transfer. This is the one difference found from Andhra Pradesh.',
    },
    {
      title: 'Property suits use three fourths of market value',
      text: 'For possession, and for a declaration with possession, the fee is on three fourths of the market value. A floor of Rs. 300 applies. "On Rs. 300" means the fee is worked out on that value, not that the fee is Rs. 300.',
    },
    {
      title: 'Probate and succession rates are high and apply to the whole amount',
      text: 'The probate rate is 2% to 5% and the succession certificate rate 2% to 6%. The rate for the band applies to the whole amount, and there is no maximum.',
    },
  ],
  notConfirmed: [
    'Cheque bounce complaint (section 138): the Act has no article for it, so no fee is shown.',
    'How paise are rounded, and whether the Re. 1 and Rs. 2 fees are still collected as printed.',
    'Appeal from an order in the High Court: the fee depends on the case. Only the lower court fee is shown.',
    'Advocate welfare fund stamps on a vakalatnama: they come from other laws and were not researched.',
    'Any change after 2021: the state Gazette was not searched, and no change was found elsewhere.',
    'A Telangana law department letter of December 2022 asked courts for fee revenue figures. No revision bill was found.',
    'Family court concessions were not researched.',
  ],
  examples: [
    { filingId: 'plaint', value: 100000, basis: 'Worked out from the Act. The Act prints no examples.' },
    { filingId: 'plaint', value: 500000, basis: 'Worked out from the Act. The Act prints no examples.' },
    { filingId: 'plaint', value: 1000000, basis: 'Worked out from the Act. The Act prints no examples.' },
    { filingId: 'possession', value: 2000000, basis: 'Worked out from section 29 and the main scale.' },
    { filingId: 'writ', basis: 'Fixed by Schedule II, Article 11(s).' },
  ],
  checkpoints: [10000, 50000, 100000, 500000, 1000000, 5000000, 10000000],
  related: { slug: 'andhra-pradesh', text: 'Andhra Pradesh uses the same fee numbers. See court fees in Andhra Pradesh.' },
};
