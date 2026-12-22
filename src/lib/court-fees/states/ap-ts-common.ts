import type { Filing, Provenance, RefundRule } from '../types';
import { prov, type Source } from './helpers';

const NOTE =
  'Read from the consolidated text of the Act. The text is from 2020 or 2021; changes after that date were not searched in the state Gazette.';

/** Fee chart items shared by Andhra Pradesh and Telangana. The two Acts carry the same numbers. */
export function apTsFilings(source: Source): readonly Filing[] {
  const p = (ref: string, note: string = NOTE): Provenance =>
    prov(ref, 'As in the consolidated Act (plaint scale since 1958)', source, 'official', note);
  const mv = (label: string, help?: string) => ({ label, help });

  return [
    {
      id: 'plaint',
      group: 'Suits and appeals',
      label: 'Plaint or appeal, by value',
      hint: 'An appeal pays the same fee as the first court would charge on the subject of the appeal.',
      fee: {
        kind: 'scale',
        scale: 'main',
        input: mv('Amount or value of the claim (Rs.)', 'The amount claimed, or the value you state for the relief.'),
      },
      provenance: p('Schedule I, Article 1(c); section 49'),
    },
    {
      id: 'possession',
      group: 'Suits and appeals',
      label: 'Suit for possession of immovable property',
      fee: {
        kind: 'scale',
        scale: 'main',
        input: {
          ...mv('Market value of the property (Rs.)', 'Market value on the day the plaint is presented.'),
          fraction: [3, 4],
          fractionText: 'Three fourths of the market value',
          floor: 300,
        },
      },
      provenance: p('Section 29; section 21'),
    },
    {
      id: 'possession-sra',
      group: 'Suits and appeals',
      label: 'Suit for possession under the Specific Relief Act (section 6)',
      fee: {
        kind: 'scale',
        scale: 'main',
        input: {
          ...mv('Market value of the property (Rs.)'),
          fraction: [1, 2],
          fractionText: 'Half of the market value',
          floor: 200,
        },
      },
      provenance: p('Section 28'),
    },
    {
      id: 'declaration-possession',
      group: 'Suits and appeals',
      label: 'Declaration with possession of land or buildings',
      fee: {
        kind: 'scale',
        scale: 'main',
        input: {
          ...mv('Market value of the property (Rs.)'),
          fraction: [3, 4],
          fractionText: 'Three fourths of the market value',
          floor: 300,
        },
      },
      provenance: p('Section 24(a)'),
    },
    {
      id: 'declaration-injunction',
      group: 'Suits and appeals',
      label: 'Declaration with an injunction, immovable property',
      fee: {
        kind: 'scale',
        scale: 'main',
        input: {
          ...mv('Market value of the property (Rs.)'),
          fraction: [1, 2],
          fractionText: 'Half of the market value',
          floor: 300,
        },
      },
      provenance: p('Section 24(b)'),
    },
    {
      id: 'declaration-other',
      group: 'Suits and appeals',
      label: 'Any other declaration',
      fee: {
        kind: 'scale',
        scale: 'main',
        input: mv('Value stated in the plaint (Rs.)', 'The court can fix a higher value. The higher value is used.'),
      },
      provenance: p('Section 24(d)'),
    },
    {
      id: 'injunction-title',
      group: 'Suits and appeals',
      label: 'Injunction where the defendant denies your title',
      fee: {
        kind: 'scale',
        scale: 'main',
        input: {
          ...mv('Market value of the property (Rs.)'),
          fraction: [1, 2],
          fractionText: 'Half of the market value',
          floor: 200,
        },
      },
      provenance: p('Section 26(a)'),
    },
    {
      id: 'injunction-other',
      group: 'Suits and appeals',
      label: 'Any other injunction',
      fee: {
        kind: 'scale',
        scale: 'main',
        input: mv('Value stated in the plaint (Rs.)', 'The court can fix a higher value. The higher value is used.'),
      },
      provenance: p('Section 26(c)'),
    },
    {
      id: 'partition-share',
      group: 'Suits and appeals',
      label: 'Partition, plaintiff out of possession',
      fee: {
        kind: 'scale',
        scale: 'main',
        input: {
          ...mv('Market value of the plaintiff\'s share (Rs.)'),
          fraction: [3, 4],
          fractionText: 'Three fourths of the market value of the share',
        },
      },
      provenance: p('Section 34(1)'),
    },
    {
      id: 'partition-possession-munsif',
      group: 'Suits and appeals',
      label: 'Partition, plaintiff in joint possession, Munsif court',
      fee: { kind: 'fixed', amount: 50 },
      provenance: p('Section 34(2)'),
    },
    {
      id: 'partition-possession-district',
      group: 'Suits and appeals',
      label: 'Partition, plaintiff in joint possession, Sub or District court',
      fee: {
        kind: 'valueBands',
        input: mv('Value of the plaintiff\'s share (Rs.)'),
        bands: [
          { upTo: 10000, exclusive: true, fee: 100 },
          { upTo: null, fee: 200 },
        ],
      },
      provenance: p('Section 34(2)'),
    },
    {
      id: 'cancellation',
      group: 'Suits and appeals',
      label: 'Cancel a decree or document',
      hint: 'If only part is challenged, enter the value of that part.',
      fee: {
        kind: 'scale',
        scale: 'main',
        input: mv('Value of the property or amount covered (Rs.)'),
      },
      provenance: p('Section 37'),
    },
    {
      id: 'specific-performance',
      group: 'Suits and appeals',
      label: 'Specific performance of a sale',
      fee: {
        kind: 'scale',
        scale: 'main',
        input: mv('Amount of the consideration (Rs.)'),
      },
      provenance: p('Section 39(a)'),
    },
    {
      id: 'eviction',
      group: 'Suits and appeals',
      label: 'Eviction of a tenant',
      fee: {
        kind: 'scale',
        scale: 'main',
        input: mv('Premium plus rent for the year before the plaint (Rs.)'),
      },
      provenance: p('Section 40(2)'),
    },
    {
      id: 'not-otherwise-provided',
      group: 'Suits and appeals',
      label: 'Suit not covered by any other rule',
      fee: {
        kind: 'valueBands',
        input: mv('Value of the suit (Rs.)'),
        bands: [
          { upTo: 3000, exclusive: true, fee: 50 },
          { upTo: 5000, fee: 100 },
          { upTo: 10000, fee: 200 },
          { upTo: null, fee: 300 },
        ],
      },
      provenance: p('Section 47'),
    },
    {
      id: 'probate',
      group: 'Succession',
      label: 'Probate or letters of administration',
      fee: {
        kind: 'wholeRate',
        input: mv('Value of the estate (Rs.)'),
        startsAt: 1,
        nilUpTo: 1000,
        bands: [
          { upTo: 5000, pct: 2 },
          { upTo: 50000, pct: 3 },
          { upTo: 100000, pct: 4 },
          { upTo: null, pct: 5 },
        ],
      },
      provenance: p(
        'Schedule I, Article 6',
        'The rate applies to the whole amount and there is no maximum. These rates are high compared with other states. They were read in both state texts, but confirm them at the registry.',
      ),
    },
    {
      id: 'succession-certificate',
      group: 'Succession',
      label: 'Succession certificate',
      hint: 'An extension of the certificate pays one and a half times the fee.',
      fee: {
        kind: 'wholeRate',
        input: mv('Debts and securities in the certificate (Rs.)'),
        startsAt: 1,
        bands: [
          { upTo: 5000, pct: 2 },
          { upTo: 25000, pct: 3 },
          { upTo: 50000, pct: 4 },
          { upTo: 100000, pct: 5 },
          { upTo: null, pct: 6 },
        ],
      },
      provenance: p(
        'Schedule I, Article 7',
        'The rate applies to the whole amount and there is no maximum. These rates are high compared with other states. They were read in both state texts, but confirm them at the registry.',
      ),
    },
    {
      id: 'writ',
      group: 'Applications and petitions',
      label: 'Writ petition under Article 226 (not habeas corpus) or petition under Article 227',
      fee: { kind: 'fixed', amount: 100 },
      provenance: p('Schedule II, Article 11(s)'),
    },
    {
      id: 'application',
      group: 'Applications and petitions',
      label: 'Application to a court',
      fee: {
        kind: 'choice',
        label: 'Which court?',
        options: [
          { id: 'ordinary', label: 'Ordinary application to a court', amount: 1 },
          { id: 'high-court', label: 'Other High Court application', amount: 2 },
        ],
      },
      provenance: p('Schedule II, Article 11(g) and 11(u)'),
    },
    {
      id: 'original-petition',
      group: 'Applications and petitions',
      label: 'Original petition not covered elsewhere',
      fee: {
        kind: 'choice',
        label: 'Which court?',
        options: [
          { id: 'munsif', label: 'Munsif court', amount: 3 },
          { id: 'district', label: 'Sub or District court', amount: 5 },
          { id: 'high-court', label: 'High Court', amount: 20 },
        ],
      },
      provenance: p('Schedule II, Article 11(l)'),
    },
    {
      id: 'injunction-application',
      group: 'Applications and petitions',
      label: 'Application for a temporary injunction or attachment',
      hint: 'In a lower court the fee is Re. 1 if the value is under Rs. 50.',
      fee: {
        kind: 'choice',
        label: 'Which court?',
        options: [
          { id: 'lower', label: 'Lower court', amount: 2 },
          { id: 'high-court', label: 'High Court', amount: 5 },
        ],
      },
      provenance: p('Schedule II, Article 11(h)'),
    },
    {
      id: 'revision',
      group: 'Applications and petitions',
      label: 'Civil revision in the High Court',
      fee: {
        kind: 'choice',
        label: 'Value of the suit',
        options: [
          { id: 'low', label: 'Rs. 1,000 or less', amount: 5 },
          { id: 'high', label: 'Above Rs. 1,000', amount: 10 },
        ],
      },
      provenance: p('Schedule II, Article 11(q)'),
    },
    {
      id: 'appeal-order-lower',
      group: 'Applications and petitions',
      label: 'Appeal from an order, lower court',
      fee: { kind: 'fixed', amount: 3 },
      provenance: p('Schedule II, Article 3', 'Only the lower court fee is shown. High Court appeal fees depend on the case and were not extracted.'),
    },
    {
      id: 'vakalatnama',
      group: 'Applications and petitions',
      label: 'Vakalatnama',
      hint: 'Advocate welfare stamps come from other laws and are not included.',
      fee: {
        kind: 'choice',
        label: 'Which court?',
        options: [
          { id: 'lower', label: 'Lower courts', amount: 2 },
          { id: 'high-court', label: 'High Court', amount: 5 },
        ],
      },
      provenance: p('Schedule II, Article 16'),
    },
    {
      id: 'caveat',
      group: 'Applications and petitions',
      label: 'Caveat',
      fee: { kind: 'fixed', amount: 10 },
      provenance: p('Schedule II, Article 18'),
    },
    {
      id: 'probate-application',
      group: 'Succession',
      label: 'Application for probate',
      hint: 'If it is contested, half the plaint fee on the estate is payable, less what was paid.',
      fee: {
        kind: 'choice',
        label: 'Which case?',
        options: [
          { id: 'india', label: 'Effect throughout India', amount: 25 },
          { id: 'small', label: 'Other, estate up to Rs. 1,000', amount: 1 },
          { id: 'large', label: 'Other, estate above Rs. 1,000', amount: 5 },
        ],
      },
      provenance: p('Schedule II, Article 11(k)'),
    },
    {
      id: 'matrimonial',
      group: 'Matrimonial',
      label: 'Matrimonial petition or appeal',
      fee: {
        kind: 'choice',
        label: 'Under which Act?',
        options: [
          { id: 'hma', label: 'Hindu Marriage Act', amount: 10 },
          { id: 'sma', label: 'Special Marriage Act, Indian Divorce Act or Parsi Act', amount: 30 },
          { id: 'muslim', label: 'Dissolution of Muslim Marriages Act', amount: 10 },
        ],
      },
      provenance: p('Schedule II, Article 1'),
    },
    {
      id: 'arbitration-award',
      group: 'Arbitration',
      label: 'Set aside an arbitral award (section 34)',
      fee: {
        kind: 'valueBands',
        input: mv('Amount of the award (Rs.)'),
        bands: [
          { upTo: 1_00_000, fee: 200 },
          { upTo: 5_00_000, fee: 500 },
          { upTo: 1_00_00_000, fee: 1000 },
          { upTo: null, fee: 2000 },
        ],
      },
      provenance: p('Schedule II, Article 11(m)'),
    },
    {
      id: 'arbitration-appeal',
      group: 'Arbitration',
      label: 'Appeal against a section 34 order',
      fee: {
        kind: 'valueBands',
        input: mv('Amount of the award (Rs.)'),
        bands: [
          { upTo: 1_00_000, fee: 300 },
          { upTo: 5_00_000, fee: 600 },
          { upTo: 1_00_00_000, fee: 1500 },
          { upTo: null, fee: 2500 },
        ],
      },
      provenance: p('Schedule II, Article 4'),
    },
    {
      id: 'complaint',
      group: 'Criminal',
      label: 'Written complaint of an offence where police cannot arrest without a warrant',
      hint: 'No article names a cheque bounce complaint, so it is not shown here.',
      fee: { kind: 'fixed', amount: 2 },
      provenance: p('Schedule II, Article 11(f)'),
    },
  ];
}

const refundP = (ref: string, inForce: string, source: Source): Provenance => prov(ref, inForce, source, 'official', NOTE);

/** Refund rules that are the same in both states. */
export function apTsCommonRefunds(source: Source): readonly RefundRule[] {
  return [
    {
      id: 'rejected-delay',
      event: 'Plaint or appeal rejected for delay or an unpaid deficit',
      fraction: null,
      text: 'The whole fee or part of it comes back, at the court\'s discretion.',
      provenance: refundP('Section 63(1)', 'As in the consolidated Act', source),
    },
    {
      id: 'time-barred',
      event: 'Appeal rejected as time-barred',
      fraction: [1, 2],
      text: 'Half the fee comes back.',
      provenance: refundP('Section 63(2)', 'As in the consolidated Act', source),
    },
    {
      id: 'remand',
      event: 'Appeal allowed and the case sent back (remand)',
      fraction: [1, 1],
      text: 'The whole fee on the appeal comes back. It does not if the party was at fault.',
      provenance: refundP('Section 64', 'As in the consolidated Act', source),
    },
    {
      id: 'review',
      event: 'Review succeeds',
      fraction: null,
      text: 'The amount above an ordinary application fee comes back.',
      provenance: refundP('Section 65', 'As in the consolidated Act', source),
    },
    {
      id: 'mistake',
      event: 'Fee paid by mistake',
      fraction: [1, 1],
      text: 'The fee comes back.',
      provenance: refundP('Section 66', 'As in the consolidated Act', source),
    },
  ];
}
