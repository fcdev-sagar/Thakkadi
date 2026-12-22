import type { StateCourtFees } from '../types';
import { apTsCommonRefunds, apTsFilings } from './ap-ts-common';
import { prov, type Source } from './helpers';
import { AP_TS_SCALE } from './scales';

const ACT: Source = {
  label: 'Andhra Pradesh Court-fees and Suits Valuation Act 1956 (India Code)',
  url: 'https://indiacode.gov.in/server/api/core/bitstreams/471c1ca4-1b72-4062-8711-b2c812cfef18/content',
};
const ACT_2005: Source = {
  label: 'Andhra Pradesh Acts 20 of 1992, 20 of 2001 and 22 of 2005 (PRS)',
  url: 'https://prsindia.org/files/bills_acts/acts_states/andhra-pradesh/1992/1992AP20.pdf',
};

export const ANDHRA_PRADESH: StateCourtFees = {
  slug: 'andhra-pradesh',
  name: 'Andhra Pradesh',
  published: true,
  verificationId: 'court-fee-andhra-pradesh',
  law: {
    name: 'Andhra Pradesh Court-fees and Suits Valuation Act, 1956',
    summary:
      'Andhra Pradesh has its own Court-fees and Suits Valuation Act of 1956. Telangana uses the same Act, with the same fee numbers.',
  },
  metaTitle: 'Andhra Pradesh Court Fee Calculator and Chart',
  metaDescription:
    'Work out court fees in Andhra Pradesh for a plaint, appeal or common filing. Full fee chart, worked examples and refund rules, checked against the law.',
  firstLine:
    'Court fees in Andhra Pradesh follow the 1956 Act. The fee is Rs. 3,426 at Rs. 1 lakh, then Rs. 100 for each Rs. 10,000 or part above that.',
  rounding: {
    mode: 'none',
    text: 'Each step counts "or part thereof", so the value is rounded up to the top of its step. The Act does not say how paise are rounded, so this calculator shows the exact amount.',
  },
  scales: { main: AP_TS_SCALE },
  mainScale: 'main',
  mainScaleTitle: 'Plaint and appeal fee (Schedule I, Article 1(c))',
  mainScaleProvenance: prov(
    'Schedule I, Article 1(c)',
    'Plaint scale substituted by A.P. Act XVII of 1958',
    ACT,
    'official',
    'Read in the consolidated text of the Act. The text is from 2021; changes after that date were not searched in the state Gazette.',
  ),
  filings: apTsFilings(ACT),
  refunds: [
    ...apTsCommonRefunds(ACT),
    {
      id: 'section-89',
      event: 'Court refers the parties to settlement under section 89 of the Code of Civil Procedure',
      fraction: [1, 1],
      text: 'The full fee on the plaint comes back. The section was inserted by Act 22 of 2005, from 16 August 2005.',
      provenance: prov('Section 66-A', '16 August 2005 (Act 22 of 2005)', ACT_2005, 'official'),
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
      title: 'Property suits use three fourths of market value',
      text: 'For possession, and for a declaration with possession, the fee is on three fourths of the market value. A floor of Rs. 300 applies. "On Rs. 300" means the fee is worked out on that value, not that the fee is Rs. 300.',
    },
    {
      title: 'Probate and succession rates are high and apply to the whole amount',
      text: 'The probate rate is 2% to 5% and the succession certificate rate 2% to 6%. The rate for the band applies to the whole amount, and there is no maximum.',
    },
    {
      title: 'The refund rule differs from Telangana',
      text: 'Andhra Pradesh section 66-A gives back the full plaint fee when the court refers the parties under section 89. Act 22 of 2005 added it. Telangana replaced section 66-A in 2020 and also allows bank transfer of refunds.',
    },
    {
      title: 'Small cause suits up to Rs. 500 pay less',
      text: 'Article 1(a) charges 40 paise per Rs. 5 up to Rs. 100, then 80 paise per Rs. 10. This calculator does not cover that case.',
    },
  ],
  notConfirmed: [
    'Cheque bounce complaint (section 138): the Act has no article for it, so no fee is shown.',
    'How paise are rounded, and whether the Re. 1 and Rs. 2 fees are still collected as printed.',
    'Appeal from an order in the High Court: the fee depends on the case. Only the lower court fee is shown.',
    'Advocate welfare fund stamps on a vakalatnama: they come from other laws and were not researched.',
    'Start dates of the 1956 Act and the 1958 scale were not read.',
    'Any change after 2021: the state Gazette was not searched, and no change was found elsewhere.',
    'Family court concessions were not researched.',
  ],
  examples: [
    { filingId: 'plaint', value: 100000, basis: 'Worked out from the Act. The Act prints no examples.' },
    { filingId: 'plaint', value: 500000, basis: 'Worked out from the Act. The Act prints no examples.' },
    { filingId: 'plaint', value: 1000000, basis: 'Worked out from the Act. The Act prints no examples.' },
    { filingId: 'possession', value: 2000000, basis: 'Worked out from section 29 and the main scale.' },
    { filingId: 'probate', value: 200000, basis: 'Worked out from Article 6: 5% on the whole amount.' },
  ],
  checkpoints: [10000, 50000, 100000, 500000, 1000000, 5000000, 10000000],
  related: { slug: 'telangana', text: 'Telangana uses the same fee numbers. See court fees in Telangana.' },
};
