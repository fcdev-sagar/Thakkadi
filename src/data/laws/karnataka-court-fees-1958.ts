import type { LegalSection } from '@/types/legal-reference';
import { AD_VALOREM_SLABS } from '@/lib/court-fee/constants/slabs';

const ACT_ID = 'karnataka-court-fees-act-1958';

export const KARNATAKA_COURT_FEES_SECTIONS: readonly LegalSection[] = [
  // ── Schedule I: Ad Valorem ─────────────────────────────────────────────────
  {
    id: `${ACT_ID}/schedule-i-article-1`,
    actId: ACT_ID,
    sectionType: 'schedule',
    number: 'I, Art. 1',
    title: 'Ad Valorem Fees on Plaints',
    fullText: [
      'Schedule I, Article 1 — summary of the ad valorem table. This is a reading aid, not a verbatim transcription of the Act.',
      'Select the row containing the subject-matter value. Fee = base fee + rate × (value − threshold).',
      ...AD_VALOREM_SLABS.map((slab) => {
        const money = (amount: number) => `₹${amount.toLocaleString('en-IN')}`;
        const range = slab.max === null
          ? `Above ${money(slab.threshold)}`
          : slab.threshold === 0
            ? `Up to ${money(slab.max)}`
            : `Above ${money(slab.threshold)} to ${money(slab.max)}`;
        return `(${slab.label}) ${range}: ${money(slab.baseFee)} + ${Number((slab.rate * 100).toFixed(2))}% of the amount above ${money(slab.threshold)}.`;
      }),
      'Table checked against India Code, printed pages 37–38, on 1 October 2026. Substituted by Act 2 of 1993 with effect from 29 January 1993. Read the linked official Act for the complete provision.',
    ].join('\n\n'),
    summary:
      'The 16-row Article 1 schedule uses the stated base fee and a rate on the amount above the threshold. The valuation basis depends on the proceeding.',
  },

  // ── Sections on specific suit types ────────────────────────────────────────
  {
    id: `${ACT_ID}/section-7`,
    actId: ACT_ID,
    sectionType: 'section',
    number: '7',
    title: 'Determination of market value',
    fullText:
      '(1) Save as otherwise provided, where the fee payable under this Act depends on the market value of any property, such value shall be determined as on the date of presentation of the plaint.\n\n' +
      '(2) The market value of land in suits falling under sections 24(a), 24(b), 26(a), 27, 28, 29, 31, 35(1), 35(2), 35(3), 36, 38, 39 or 45 shall be deemed to be,—\n' +
      '(a) where the land forms an entire estate, or a definite share of an estate, paying annual revenue to Government, or forms part of such an estate and is recorded in the Deputy Commissioner’s register as separately assessed with such revenue, and such revenue is permanently settled—twenty-five times the revenue so payable;\n' +
      '(b) where the land forms an entire estate, or a definite share of an estate, paying annual revenue to Government, or forms part of such estate and is recorded as aforesaid, and such revenue is settled, but not permanently—twelve and a half times the revenue so payable;\n' +
      '(c) where the land pays no such revenue, or has been partially exempted from such payment, or is charged with any fixed payment in lieu of such revenue—fifteen times the net profits if any from the land during the year next before the date of presenting the plaint or thirty times the revenue payable on the same extent of similar land in the neighbourhood, whichever is lower;\n' +
      '(d) where the land forms part of an estate paying revenue to Government, but is not a definite share of such estate and is not separately assessed as above mentioned or the land is a garden or the land is a house site whether assessed to full revenue or not, or is land not falling within the foregoing description—the market value of the land.\n\n' +
      'Explanation.—The word “estate”, as used in this section means any land subject to the payment of revenue, for which the proprietor or farmer or raiyat shall have executed a separate engagement to Government, or which in the absence of such engagement shall have been separately assessed with revenue.',
    summary:
      'Market value is taken on the date the plaint is presented. For land in the listed suits, clauses (a) to (c) set the value from land revenue or net profits. Clause (d) uses the actual market value for house sites, gardens and other land.',
  },
  {
    id: `${ACT_ID}/section-21`,
    actId: ACT_ID,
    sectionType: 'section',
    number: '21',
    title: 'Suits for money',
    fullText:
      'In a suit for money (including a suit for damages or compensation, or arrears of maintenance, of annuities, or of other sums payable periodically), fee shall be computed on the amount claimed.',
    summary:
      'Fee in money suits (including damages, compensation, or arrears) is computed ad valorem on the amount claimed.',
  },
  {
    id: `${ACT_ID}/section-24`,
    actId: ACT_ID,
    sectionType: 'section',
    number: '24',
    title: 'Suits for declaration',
    fullText:
      'In a suit for a declaratory decree or order, whether with or without consequential relief, not falling under section 25,—\n\n' +
      '(a) where the prayer is for a declaration and for possession of the property to which the declaration relates, fee shall be computed on the market value of the property or on rupees one thousand, whichever is higher;\n\n' +
      '(b) where the prayer is for a declaration and for consequential injunction and the relief sought is with reference to any immovable property, fee shall be computed on one-half of the market value of the property or on rupees one thousand, whichever is higher;\n\n' +
      '(c) [Omitted by Act 13 of 1982 w.e.f. 1.4.1982]\n\n' +
      '(d) in other cases, whether the subject matter of the suit is capable of valuation or not, fee shall be computed on the amount at which the relief sought is valued in the plaint or on rupees one thousand whichever is higher.',
    summary:
      'Prescribes fee computation for declaratory suits: full market value for possession, half market value for consequential injunction (immovable property), and plaint valuation for other cases, subject in each case to a minimum of Rs. 1,000.',
  },
  {
    id: `${ACT_ID}/section-25`,
    actId: ACT_ID,
    sectionType: 'section',
    number: '25',
    title: 'Adoption suits',
    fullText:
      'In a suit for a declaration in regard to the validity or invalidity of an adoption or the factum of an adoption, fee shall be payable at the following rates:—\n\n' +
      '(a) In a Court of Civil Judge (Junior Division) when the market value of the property involved in or affected by the relief does not exceed Rs. 5,000 — Rupees twenty-five.\n\n' +
      '(b) (i) In the Court of Civil Judge (Junior Division) when the market value of the property involved in or affected by the relief exceeds Rs. 5,000, and\n' +
      '(ii) In any Court other than the Courts specified in (a) — Rupees one hundred if the market value of the property involved in or affected by the relief is Rs. 15,000 or less and rupees two hundred and fifty if it is above Rs. 15,000.',
    summary:
      'Fixed fee tiers for adoption suits: Rs. 25 (in Civil Judge Junior Division up to Rs. 5,000), Rs. 100 (up to Rs. 15,000 in other cases), or Rs. 250 (above Rs. 15,000).',
  },
  {
    id: `${ACT_ID}/section-26`,
    actId: ACT_ID,
    sectionType: 'section',
    number: '26',
    title: 'Suits for injunction',
    fullText:
      'In a suit for injunction,—\n\n' +
      '(a) where the relief sought is with reference to any immovable property, and\n' +
      '(i) where the plaintiff alleges that his title to the property is denied, or\n' +
      '(ii) where an issue is framed regarding the plaintiff’s title to the property,\n' +
      '—fee shall be computed on one-half of the market value of the property or on rupees one thousand, whichever is higher;\n\n' +
      '(b) [Omitted by Act 13 of 1982 w.e.f. 1.4.1982]\n\n' +
      '(c) in any other case, whether the subject-matter of the suit has a market value or not, fee shall be computed on the amount at which the relief sought is valued in the plaint or on rupees one thousand, whichever is higher.',
    summary:
      'Fees for injunction suits: one-half of market value where title to immovable property is denied or in issue (clause (a)); plaint valuation in all other cases (clause (c); clause (b) was omitted in 1982). Minimum Rs. 1,000.',
  },
  {
    id: `${ACT_ID}/section-27`,
    actId: ACT_ID,
    sectionType: 'section',
    number: '27',
    title: 'Suits relating to trust property',
    fullText:
      'In a suit for possession or joint possession of trust property or for a declaratory decree, whether with or without consequential relief in respect of it, between trustees or rival claimants to the office of trustee or between a trustee and a person who has ceased to be trustee, fee shall be computed on one-fifth of the market value of the property subject to a maximum fee of rupees two hundred or where the property has no market value, on rupees one thousand:\n\n' +
      'Provided that, where the property does not have a market value, value for the purpose of determining the jurisdiction of courts shall be such amount as the plaintiff shall state in the plaint.\n\n' +
      'Explanation.—For the purpose of this section, property comprised in a Hindu, Muslim or other religious or charitable endowment shall be deemed to be trust property and the manager of any such property shall be deemed to be the trustee thereof.',
    summary:
      'Fee computed on 1/5 of market value of trust property (capped at Rs. 200 fee), or on Rs. 1,000 where the property has no market value.',
  },
  {
    id: `${ACT_ID}/section-28`,
    actId: ACT_ID,
    sectionType: 'section',
    number: '28',
    title: 'Suits for possession under the Specific Relief Act, 1877',
    fullText:
      'In a suit for possession of immovable property under section 9 of the Specific Relief Act, 1877 (Central Act I of 1877), fee shall be computed on one-half of the market value of the property or on rupees one thousand, whichever is higher.',
    summary:
      'Fee computed on one-half of the market value of immovable property (minimum Rs. 1,000) in summary possession suits under the Specific Relief Act (corresponding to Section 6 of the Specific Relief Act, 1963).',
  },
  {
    id: `${ACT_ID}/section-29`,
    actId: ACT_ID,
    sectionType: 'section',
    number: '29',
    title: 'Suits for possession not otherwise provided for',
    fullText:
      'In a suit for possession of immovable property not otherwise provided for, fee shall be computed on the market value of the property or on rupees one thousand, whichever is higher.',
    summary:
      'Fee computed on full market value (or Rs. 1,000, whichever is higher) for immovable-property possession suits not otherwise provided for.',
  },
  {
    id: `${ACT_ID}/section-30`,
    actId: ACT_ID,
    sectionType: 'section',
    number: '30',
    title: 'Suits relating to easements',
    fullText:
      'In a suit relating to an easement, whether by the dominant or the servient owner, fee shall be computed on the amount at which the relief sought is valued in the plaint, which amount shall in no case be less than rupees one thousand:\n\n' +
      'Provided that, where compensation is claimed besides other relief relating to such easement, fee shall be paid on the amount claimed as compensation in addition to the fee payable on such other relief.',
    summary:
      'Fee computed on plaint valuation (not less than Rs. 1,000), plus additional fee on any compensation claimed.',
  },
  {
    id: `${ACT_ID}/section-31`,
    actId: ACT_ID,
    sectionType: 'section',
    number: '31',
    title: 'Pre-emption suits',
    fullText:
      'In a suit to enforce a right of pre-emption, fee shall be computed on the amount of the consideration for the sale which the pre-emptor seeks to avoid or on the market value, whichever is less.',
    summary:
      'Fee computed on the lower of the sale consideration or the market value of the property.',
  },
  {
    id: `${ACT_ID}/section-32`,
    actId: ACT_ID,
    sectionType: 'section',
    number: '32',
    title: 'Suits relating to mortgages',
    fullText:
      '(1) In a suit to recover the money due on a mortgage, fee shall be computed on the amount claimed.\n' +
      'Explanation.—It is immaterial that sale of the mortgaged property is not prayed for.\n\n' +
      '(2) Where, in such a suit, the holder of a prior mortgage or charge is impleaded and he prays in his written statement that the amount due on his mortgage or charge be determined and that the decree contain a direction for the payment of such amount to him, fee shall be payable on the written statement computed on the amount claimed:\n\nProvided that, where the holder of the mortgage or charge has paid a fee in any other proceeding on the claim to which his written statement relates credit shall be given for the fee paid by him in such other proceeding.\n\n' +
      '(3) Where, in such a suit, the mortgaged property is sold and the holder of a prior or subsequent mortgage or charge applies for payment to him, out of the sale proceeds, of the amount due on his mortgage or charge, such holder of the prior or subsequent mortgage or charge shall pay on his application a fee computed on the amount claimed by him:\n\nProvided that, where such holder of the mortgage or charge is a party to the suit in which the sale was held and has paid fee on the written statement filed by him in the suit, no fee shall be payable by him on the application for payment out of the sale proceeds:\n\nProvided further that, where the holder of the mortgage or charge, not being a party to the suit in which the sale is held, has paid a fee in any other proceeding on the claim to which his application relates, credit shall be given for the fee paid by him in such other proceeding.\n\n' +
      '(4) In a suit by a co-mortgagee for the benefit of himself and the other co-mortgagees, fee shall be computed on the amount claimed on the entire mortgage:\n' +
      'Provided that, where a co-mortgagee impleaded as defendant in such suit claims on the entire mortgage a larger sum than is claimed in the plaint, the difference between the fee computed on the entire sum claimed in such defendant’s written statement and the fee computed on the entire sum claimed in the plaint shall be payable on the written statement.\n' +
      'Explanation.—Nothing in this sub-section shall be construed as affecting the law of limitation.\n\n' +
      '(5) (a) In a suit by a sub-mortgagee to recover the amount claimed on the sub-mortgage by sale of the mortgagee’s interest in the mortgaged property, fee shall be computed on the amount claimed under the sub-mortgage.\n' +
      '(b) In a suit by a sub-mortgagee, if the prayer is for the sale of the property mortgaged to the original mortgagee and the original mortgagor is also impleaded as a defendant, fee shall be computed on the entire amount claimed on the original mortgage which is sub-mortgaged to him.\n\n' +
      '(6) Where the holder of a prior or subsequent mortgage or charge is impleaded in a suit by a co-mortgagee to which sub-section (4) applies, or in a suit by a sub-mortgagee to which sub-section (5) applies, the provisions of sub-sections (2) and (3) shall apply mutatis mutandis to a written statement or an application filed by such holder of mortgage or charge.\n\n' +
      '(7) Where the original mortgagee who is impleaded in a suit to which the provisions of sub-section (5)(b) apply claims on the mortgage sub-mortgaged by him a larger amount than is claimed in the plaint, the provisions of sub-section (4) shall apply mutatis mutandis to the written statement of such mortgagor.\n\n' +
      '(8) In a suit against a mortgagee for redemption of a mortgage, fee shall be computed on the amount due on the mortgage as stated in the plaint or on one-fourth of the principal amount secured under the mortgage, whichever is higher:\n' +
      'Provided that, where the amount due on the mortgage is found to be more than the amount on which fee has been paid by the plaintiff, no decree shall be passed until the deficit fee is paid:\n' +
      'Provided further that, in the case of a usufructuary or anomalous mortgage, if the plaintiff prays for redemption as well as for accounts of surplus profits, fee shall be levied separately on the relief for accounts as in a suit for accounts.\n\n' +
      '(9) In a suit by a mortgagee to foreclose the mortgage or, where the mortgage is made by conditional sale, to have the sale declared absolute, fee shall be computed on the amount claimed in the plaint by way of principal and interest.',
    summary:
      'Prescribes fee computation for mortgage suits: sub-section (1) on amount claimed for recovery; sub-section (4) on entire mortgage amount for co-mortgagees; sub-section (5) on sub-mortgage or original mortgage amount; sub-section (8) on higher of amount due or 1/4 principal for redemption; sub-section (9) on principal and interest claimed for foreclosure.',
  },
  {
    id: `${ACT_ID}/section-33`,
    actId: ACT_ID,
    sectionType: 'section',
    number: '33',
    title: 'Suits for accounts',
    fullText:
      '(1) In a suit for accounts, fee shall be computed on the amount sued for as estimated in the plaint.\n\n' +
      '(2) Where the amount payable to the plaintiff as ascertained in the suit is in excess of the amount as estimated in the plaint, no decree directing payment of the amount as so ascertained shall be passed until the difference between the fee actually paid and the fee that would have been payable had the suit comprised the whole of the amount so ascertained, is paid. If the additional fee is not paid within such time as the Court may fix, the decree shall be limited to the amount to which the fee paid extends.\n\n' +
      '(3) Where in any such suit it is found that any amount is payable to the defendant, no decree shall be passed in his favour until he pays the fee due on the amount.',
    summary:
      'Fee computed initially on the amount sued for as estimated in the plaint, with deficit fee payable on any higher amount ascertained before decree.',
  },
  {
    id: `${ACT_ID}/section-34`,
    actId: ACT_ID,
    sectionType: 'section',
    number: '34',
    title: 'Suits for dissolution of partnership',
    fullText:
      '(1) In a suit for dissolution of partnership and accounts or for accounts of dissolved partnership, fee shall be computed on the value of the plaintiff’s share in the partnership as estimated by the plaintiff.\n\n' +
      '(2) If the value of the plaintiff’s share as ascertained in the suit exceeds the value as estimated in the plaint, no decree, or where there has been a preliminary decree, no final decree, shall be passed in favour of the plaintiff, no payment shall be made out of the assets of the partnership and no property shall be allotted as for the plaintiff’s share, until the difference between the fee actually paid and the fee that would have been payable had the suit comprised the whole of the value so ascertained, is paid.\n\n' +
      '(3) No final decree shall be passed, no money shall be paid and no allotment of property shall be made in favour of a defendant in any such suit as, for or on account of, his share of the assets of the partnership, until the fee computed on the amount or value of his share of the assets of the partnership is paid.',
    summary:
      "Fee computed on the estimated value of the plaintiff's share in the partnership, subject to payment of any deficit fee before final decree.",
  },
  {
    id: `${ACT_ID}/section-35`,
    actId: ACT_ID,
    sectionType: 'section',
    number: '35',
    title: 'Partition suits',
    fullText:
      '(1) In a suit for partition and separate possession of a share of joint family property or of property owned, jointly or in common, by a plaintiff whose title to such property is denied, or who has been excluded from possession of such property, fee shall be computed on the market value of the plaintiff’s share.\n\n' +
      '(2) In a suit for partition and separate possession of joint family property or property owned, jointly or in common, by a plaintiff who is in joint possession of such property, fee shall be paid at the following rates:—\n' +
      '  - Rupees fifteen if the value of plaintiff’s share is Rs. 3,000 or less;\n' +
      '  - Rupees thirty if the value is above Rs. 3,000 but not more than Rs. 5,000;\n' +
      '  - Rupees one hundred if the value is above Rs. 5,000 but below Rs. 10,000; and\n' +
      '  - Rupees two hundred if the value is Rs. 10,000 and above.\n\n' +
      '(3) Where, in a suit falling under sub-section (1) or sub-section (2), a defendant claims partition and separate possession of his share of the property, fee shall be payable on his written statement computed on half the market value of his share or at half the rates specified in sub-section (2), according as such defendant has been excluded from possession or is in joint possession.\n\n' +
      '(4) Where, in a suit falling under sub-section (1) or sub-section (2), the plaintiff or the defendant seeks cancellation of decree or other document of the nature specified in section 38 separate fee shall be payable on the relief of cancellation in the manner specified in that section.',
    summary:
      'Ad valorem on market value of share when title is denied or plaintiff is excluded from possession (sub-section (1)); fixed fees of Rs. 15 (up to Rs. 3,000), Rs. 30 (above Rs. 3,000 to Rs. 5,000), Rs. 100 (above Rs. 5,000 and below Rs. 10,000), or Rs. 200 (Rs. 10,000 and above) when in joint possession (sub-section (2)).',
  },
  {
    id: `${ACT_ID}/section-36`,
    actId: ACT_ID,
    sectionType: 'section',
    number: '36',
    title: 'Suits for joint possession',
    fullText:
      'In a suit for joint possession of joint family property or of property owned, jointly or in common, by a plaintiff who has been excluded from possession, fee shall be computed on the market value of the plaintiff’s share.',
    summary:
      "Fee computed on the market value of the plaintiff's share.",
  },
  {
    id: `${ACT_ID}/section-37`,
    actId: ACT_ID,
    sectionType: 'section',
    number: '37',
    title: 'Administration suits',
    fullText:
      '(1) In a suit for the administration of an estate, fee shall be levied on the plaint at the rates specified in section 47.\n\n' +
      '(2) Where any amount or share or part of the assets of the estate is found due to the plaintiff, and the fee computed on the amount or the market value of such share or part of the assets exceeds the fee paid on the plaint, no payment shall be made and no decree directing payment of money or confirming title to such share or part of the assets shall be passed until the difference between the fee actually paid and the fee computed on the amount or value of the property is paid.\n\n' +
      '(3) No payment shall be made, no decree directing payment of money or confirming title to any share or part of the assets of the estate shall be passed in favour of a defendant in a suit for administration, until the fee computed on the amount or value of such share or part of such assets is paid by such defendant.\n\n' +
      '(4) In computing the fee payable by a plaintiff or by a defendant under sub-section (2) or sub-section (3), credit shall be given for the fee if any, paid by such plaintiff or by such defendant in any other proceeding in respect of the claim on the basis of which such amount or share or part of the assets of the estate becomes due to such plaintiff or to such defendant.',
    summary:
      'Fee on plaint levied initially at Section 47 fixed rates, with ad valorem difference payable on shares/assets found due before decree.',
  },
  {
    id: `${ACT_ID}/section-38`,
    actId: ACT_ID,
    sectionType: 'section',
    number: '38',
    title: 'Suits for cancellation of decrees, etc.',
    fullText:
      '(1) In a suit for cancellation of a decree for money or other property having a money value, or other document which purports or operates to create, declare, assign, limit or extinguish, whether in present or in future, any right, title or interest in money, movable or immovable property, fee shall be computed on the value of the subject-matter of the suit, and such value shall be deemed to be,—\n' +
      '  - if the whole decree or other document is sought to be cancelled, the amount or value of the property for which the decree was passed or other document was executed;\n' +
      '  - if a part of the decree or other document is sought to be cancelled, such part of the amount or value of the property.\n\n' +
      '(2) If the decree or other document is such that the liability under it cannot be split up and the relief claimed relates only to a particular item of property belonging to the plaintiff or to the plaintiff’s share in any such property, fee shall be computed on the value of such property or share or on the amount of the decree, whichever is less.\n\n' +
      'Explanation 1.—A suit to set aside an award shall be deemed to be a suit to set aside a decree within the meaning of this section.\n\n' +
      'Explanation 2.—In a suit for cancellation of a decree and possession of any property, the fee shall be computed as in a suit for possession of such property.',
    summary:
      'Fee computed on the amount or value of the property for which the decree was passed or instrument was executed (or the relevant part/share).',
  },
  {
    id: `${ACT_ID}/section-39`,
    actId: ACT_ID,
    sectionType: 'section',
    number: '39',
    title: 'Suits to set aside attachment, etc.',
    fullText:
      '(1) In a suit to set aside an attachment by a civil or revenue court of any property, movable or immovable, or of any interest therein or of any interest in revenue, or to set aside an order passed on an application made to set aside the attachment, fee shall be computed on one-fourth of the market value of the attached property in respect of which the suit is instituted or on the amount for which the property was attached, whichever is less.\n\n' +
      '(2) In a suit to set aside any other summary decision or order of a civil or revenue court, if the subject-matter of the suit has a market value, fee shall be computed on one-fourth of such value, and in other cases, fee shall be payable at the rates specified in section 47.\n\n' +
      'Explanation.—For the purpose of this section, the Registrar of Co-operative Societies shall be deemed to be a civil court.',
    summary:
      'Fee computed on one-fourth of the market value of the attached property or the attachment amount, whichever is less.',
  },
  {
    id: `${ACT_ID}/section-40`,
    actId: ACT_ID,
    sectionType: 'section',
    number: '40',
    title: 'Suits for specific performance',
    fullText:
      'In a suit for specific performance, whether with or without possession, fee shall be payable,—\n\n' +
      '(a) in the case of a contract of sale, computed on the amount of the consideration;\n\n' +
      '(b) in the case of a contract of mortgage, computed on the amount agreed to be secured by the mortgage;\n\n' +
      '(c) in the case of a contract of lease, computed on the aggregate amount of the fine or premium, if any, and of the average of the annual rent agreed to be paid;\n\n' +
      '(d) in the case of a contract of exchange, computed on the amount of the consideration, or as the case may be, on the market value of the property sought to be got in exchange;\n\n' +
      '(e) in other cases, where the consideration for the promise sought to be enforced has a market value, computed on such market value or where such consideration has no market value, at the rates specified in section 47.',
    summary:
      'Fee computation for specific performance suits: (a) sale consideration, (b) mortgage amount, (c) lease fine/premium plus average annual rent, (d) consideration or market value of property sought in exchange, (e) market value of consideration, or Section 47 fixed rates where consideration has no market value.',
  },
  {
    id: `${ACT_ID}/section-41`,
    actId: ACT_ID,
    sectionType: 'section',
    number: '41',
    title: 'Suits between landlord and tenant',
    fullText:
      '(1) In the following suits between landlord and tenant in civil courts, namely:—\n' +
      '(a) for the delivery by a tenant of the counterpart of a lease or for acceptance of patta in exchange for a muchalike;\n' +
      '(b) for enhancement of rent;\n' +
      '(c) for the delivery by a landlord of a lease or for obtaining a patta in exchange for a muchalike;\n' +
      '(d) for recovering occupancy of immovable property from which a tenant has been illegally ejected by the landlord;\n' +
      '(e) for establishing or disproving a right of occupancy;\n' +
      'fee shall be levied on the amount of rent for the immovable property to which the suit relates, payable for the year next before the date of presenting the plaint.\n\n' +
      '(2) In a suit for recovery of immovable property from a tenant including a tenant holding over after the termination of a tenancy, fee shall be computed on the premium, if any, and on the rent payable for the year next before the date of presenting the plaint.\n\n' +
      'Explanation.—Rent includes also damages for use and occupation payable by a tenant holding over.',
    summary:
      'Fee computed on the previous year’s annual rent in suits under sub-section (1), and on the premium (if any) plus the previous year’s annual rent (including damages for use and occupation) in eviction/recovery suits against a tenant under sub-section (2).',
  },
  {
    id: `${ACT_ID}/section-42`,
    actId: ACT_ID,
    sectionType: 'section',
    number: '42',
    title: 'Suits for mesne profits',
    fullText:
      '(1) In a suit for mesne profits or for immovable property and mesne profits, fee shall in respect of mesne profits be computed, where the amount is stated approximately and sued for, on such amount. If the profits ascertained to be due to the plaintiff are in excess of the profits as approximately estimated and sued for no decree shall be passed until the difference between the fee actually paid and the fee that would have been payable had the suit comprised the whole of the profits so ascertained is paid.\n\n' +
      '(2) Where a decree directs an enquiry as to the mesne profits which have accrued on the property, whether prior or subsequent to the institution of the suit, no final decree shall be passed till the difference between the fee actually paid and the fee which would have been payable had the suit comprised the whole of the profits accrued due till the date of such decree is paid.\n\n' +
      '(3) Where, for a period subsequent to the date of the decree or final decree, such decree or final decree directs payment of mesne profits at a specified rate, such decree or final decree shall not be executed until the fee computed on the amount claimed in execution has been paid.',
    summary:
      'Fee in respect of mesne profits is computed on the approximate amount stated and sued for, with deficit fee payable on ascertained profits before decree or execution.',
  },
  {
    id: `${ACT_ID}/section-43`,
    actId: ACT_ID,
    sectionType: 'section',
    number: '43',
    title: 'Suits to alter or cancel entry in revenue registers and certain suits in revenue courts',
    fullText:
      '(1) In a suit to alter or cancel any entry in a revenue or survey registers or records of the names of proprietors of revenue-paying estate, the fee payable shall be fifty rupees.\n\n' +
      '(2) In suits in revenue courts relating to a village office, the fee payable shall be fifty rupees.\n\n' +
      '(3) & (4) [Omitted by Act 10 of 2003 w.e.f. 1.4.2003]',
    summary:
      'Fixed fee of Rs. 50.',
  },
  {
    id: `${ACT_ID}/section-44`,
    actId: ACT_ID,
    sectionType: 'section',
    number: '44',
    title: 'Suits relating to public matters',
    fullText:
      'In a suit for relief under section 14 of the Religious Endowments Act, 1863 (Central Act XX of 1863), or under section 91 or section 92 of the Code of Civil Procedure, 1908 (Central Act V of 1908), or under section 50 of the Bombay Public Trusts Act, 1950 (Bombay Act XXIX of 1950), the fee payable shall be fifty rupees.',
    summary:
      'Fixed fee of Rs. 50 for suits under Religious Endowments Act s. 14, CPC ss. 91–92, or Bombay Public Trusts Act s. 50.',
  },
  {
    id: `${ACT_ID}/section-45`,
    actId: ACT_ID,
    sectionType: 'section',
    number: '45',
    title: 'Interpleader suits',
    fullText:
      '(1) In an interpleader suit, fee shall be payable on the plaint at the rates specified in section 47.\n\n' +
      '(2) Where issues are framed as between the claimants, fee shall be payable computed on the amount of the debt or the money or the market value of other property, movable or immovable, which forms the subject-matter of the suit. In levying such fee, credit shall be given for the fee paid on the plaint; and the balance of the fee shall be paid in equal shares by the claimants who claim the debt or the sum of money or the property adversely to each other.\n\n' +
      '(3) Value for the purpose of determining the jurisdiction of courts shall be the amount of the debt, or the sum of money or the market value of other property to which the suit relates.',
    summary:
      'Fee on plaint at Section 47 fixed rates initially; once issues are framed between claimants, ad valorem fee on the subject-matter value is shared equally by adverse claimants (with credit for the plaint fee).',
  },
  {
    id: `${ACT_ID}/section-47`,
    actId: ACT_ID,
    sectionType: 'section',
    number: '47',
    title: 'Suits not otherwise provided for',
    fullText:
      'In suits not otherwise provided for, fee shall be payable at the following rates:—\n\n' +
      '(i) In a Revenue Court — Rupees fifty.\n\n' +
      '(ii) In any Civil Court —\n' +
      '  - Rupees twenty if the value of the subject matter is Rs. 5,000 or less;\n' +
      '  - Rupees one hundred if the value is above Rs. 5,000 but below Rs. 10,000; and\n' +
      '  - Rupees two hundred if the value is Rs. 10,000 and above.',
    summary:
      'Rs. 50 fixed fee in revenue courts; tiered fixed fees in civil courts: Rs. 20 (up to Rs. 5,000), Rs. 100 (above Rs. 5,000 and below Rs. 10,000), and Rs. 200 (Rs. 10,000 and above).',
  },
  {
    id: `${ACT_ID}/section-48`,
    actId: ACT_ID,
    sectionType: 'section',
    number: '48',
    title: 'Fee on memorandum of appeal against decision, award or order relating to compensation',
    fullText:
      'The fee payable under this Act on a memorandum of appeal against a decision or an award or order relating to compensation under any Act for the time being in force for the acquisition of property for public purposes shall be computed on the difference between the amount awarded and the amount claimed by the appellant.\n\n' +
      'Explanation.—For the purpose of this section the expressions of "amount awarded" and "amount claimed" include any other additional sum payable in accordance with the law providing for acquisition in consideration of the compulsory nature of the acquisition.',
    summary:
      'Fee computed ad valorem on the difference between the amount awarded and the amount claimed by the appellant (including statutory solatium/additional sums).',
  },
  {
    id: `${ACT_ID}/section-49`,
    actId: ACT_ID,
    sectionType: 'section',
    number: '49',
    title: 'Appeals',
    fullText:
      'Save as provided in section 48, the fee payable in an appeal shall be the same as the fee that would be payable in the court of first instance on the subject matter of the appeal:\n\n' +
      'Provided that, in levying fee on a memorandum of appeal against a final decree by a person whose appeal against the preliminary decree passed by the court of first instance or by the court of appeal is pending, credit shall be given for the fee paid by such person in the appeal against the preliminary decree.\n\n' +
      'Explanation (1).—Whether the appeal is against the refusal of a relief or against the grant of the relief, the fee payable in the appeal shall be the same as the fee that would be payable on the relief in the court of first instance.\n\n' +
      'Explanation (2).—Costs shall not be deemed to form part of the subject matter of the appeal except where such costs form themselves the subject matter of the appeal or relief is claimed as regards costs on grounds additional to, or independent of, the relief claimed regarding the main subject matter in the suit.\n\n' +
      'Explanation (3).—In claims which include the award of interest subsequent to the institution of the suit, the interest accrued during the pendency of the suit till the date of decree shall be deemed to be part of the subject matter of the appeal except where such interest is relinquished.\n\n' +
      'Explanation (4).—Where the relief prayed for in the appeal is different from the relief prayed for or refused in the court of first instance, the fee payable in the appeal shall be the fee that would be payable in the court of first instance on the relief prayed for in the appeal.\n\n' +
      'Explanation (5).—Where the market value of the subject matter of the appeal has to be ascertained for the purpose of computing or determining the fee payable, such market value shall be ascertained as on the date of presentation of the plaint.',
    summary:
      'Save for compensation appeals under Section 48 (and miscellaneous order appeals under Schedule II, Article 3), the fee in an appeal equals the fee payable in the court of first instance on the subject-matter of the appeal.',
  },

  // ── Chapter V: Valuation of Suits ──
  {
    id: `${ACT_ID}/section-50`,
    actId: ACT_ID,
    sectionType: 'section',
    number: '50',
    title: 'Suits not otherwise provided for',
    fullText:
      '(1) In a suit as to whose value for the purpose of determining the jurisdiction of courts, specific provision is not otherwise made in this Act or in any other law, value for that purpose and value for the purpose of computing the fee payable under this Act shall be the same.\n\n' +
      'Provided that notwithstanding anything contained in sub-section (2) of section 7, the value of land specified in clauses (a), (b) or (c) of the said sub-section shall, for purposes of determining the jurisdiction of courts, be the market value of such land.\n\n' +
      '(2) In a suit where fee is payable under this Act at a fixed rate, the value for the purpose of determining the jurisdiction of courts shall be the market value or where it is not possible to estimate it at a money value such amount as the plaintiff shall state in the plaint.',
    summary:
      'The value used for the court fee also decides which court hears the suit, unless a law says otherwise. Land valued under section 7(2)(a) to (c) goes by its market value for this purpose, and so do suits with a fixed fee.',
  },

  // ── Chapter VII: Refunds and Remissions ────────────────────────────────────
  {
    id: `${ACT_ID}/section-63`,
    actId: ACT_ID,
    sectionType: 'section',
    number: '63',
    title: 'Refund in cases of delay in presentation of plaint, etc.',
    fullText:
      '(1) Where a plaint or memorandum of appeal is rejected on the ground of delay in its re-presentation, or where the fee paid on a plaint or memorandum of appeal is deficient and the deficiency is not made good within the time allowed by law or granted by the court, or the delay in payment of the deficit fee is not condoned and the plaint or memorandum of appeal is consequently rejected, the court shall direct the refund to the plaintiff or the appellant, of the fee paid on the plaint or memorandum of appeal which has been rejected.\n\n' +
      '(2) Where a memorandum of appeal is rejected on the ground that it was not presented within the time allowed by the law of limitation, one-half of the fee shall be refunded.',
    summary:
      '100% refund when a plaint or appeal is rejected for delay in re-presentation or non-payment of deficit court fee (sub-section (1)); 50% refund when a memorandum of appeal is rejected as barred by limitation (sub-section (2)).',
  },
  {
    id: `${ACT_ID}/section-64`,
    actId: ACT_ID,
    sectionType: 'section',
    number: '64',
    title: 'Refund in cases of remand',
    fullText:
      '(1) Where a plaint or memorandum of appeal which has been rejected by the lower court is ordered to be received, or where a suit is remanded in appeal for a fresh decision by the lower court, the court making the order or remanding the appeal shall, where the whole decree is reversed and the suit is remanded, and may in other cases direct the refund to the appellant of the full amount of fee paid on the memorandum of appeal; and, if the remand is on second appeal, also on the memorandum of appeal in the first appellate court.\n\n' +
      '(2) Where an appeal is remanded in second appeal for a fresh decision by the lower appellate court, the High Court remanding the appeal may direct the refund to the appellant of the full amount of fee paid on the memorandum of second appeal:\n\n' +
      'Provided that, no refund shall be ordered if the remand was caused by the fault of the party who would otherwise be entitled to a refund:\n\n' +
      'Provided further that, if the order of remand does not cover the whole of the subject matter of the suit, the refund shall not extend to more than so much fee as would have been originally payable on that part of the subject-matter in respect whereof the suit has been remanded.',
    summary:
      '100% refund of the appeal court fee where the whole decree is reversed and the suit is remanded for a fresh decision (unless caused by the party’s own fault, and proportionate if only part is remanded).',
  },
  {
    id: `${ACT_ID}/section-66`,
    actId: ACT_ID,
    sectionType: 'section',
    number: '66',
    title: 'Refund on settlement before hearing',
    fullText:
      '(1) Where the Court refers the parties to the suit to any one of the modes of settlement of dispute referred to in section 89 of the Code of Civil Procedure, 1908 and the dispute is settled, hundred percent of the amount of Court fee paid in respect of the claim or claims in the suits shall be ordered by the Court to be refunded to the parties by whom the same have been respectively paid.\n\n' +
      '(2) In cases not covered by sub-section (1), whenever by agreement of parties,—\n' +
      '(a) any suit is dismissed as settled out of Court before any evidence has been recorded on the merits of the claim; or\n' +
      '(b) any suit is compromised ending in a compromise decree before any evidence has been recorded on the merits of the claim; or\n' +
      '(c) any appeal is disposed of before the commencement of hearing of such appeal;\n' +
      'hundred percent of the amount of court fee paid in respect of the claim or claims in the suit or appeal shall be ordered by the court to be refunded to the parties who have paid such fee.\n\n' +
      '[Amended by Karnataka Act 37 of 2020, s. 2 (w.e.f. 31.07.2020), substituting "hundred percent" for "seventy five percent" in sub-sections (1) and (2). Note: The local archived India Code PDF (/laws/documents/karnataka-court-fees-act-1958.pdf) is consolidated only up to Karnataka Act 09 of 2015 and therefore still prints "seventy five percent"; see the linked DPAL consolidated Act PDF for the post-2020 text.]',
    summary:
      '100% full refund of court fee (increased from 75% by Karnataka Act 37 of 2020) when a dispute is settled through CPC Section 89 ADR (mediation, Lok Adalat, arbitration, conciliation) or settled/compromised by agreement before evidence is recorded on the merits (or before appeal hearing commences).',
  },
  {
    id: `${ACT_ID}/section-67`,
    actId: ACT_ID,
    sectionType: 'section',
    number: '67',
    title: 'Refund of fee paid by mistake or inadvertence',
    fullText:
      'The fee paid by mistake or inadvertence shall be ordered to be refunded.',
    summary:
      '100% refund of any court fee paid by mistake or inadvertence.',
  },

  // ── Schedule I: Additional Articles ────────────────────────────────────────
  {
    id: `${ACT_ID}/schedule-i-article-2a`,
    actId: ACT_ID,
    sectionType: 'schedule',
    number: 'I, Art. 2(a)',
    title: 'Compensation petitions under Provincial Insolvency Act s. 26 or CPC s. 95',
    fullText:
      'Article 2(a) — Petition under section 26 of the Provincial Insolvency Act, 1920, as extended and amended by the Provincial Insolvency (Karnataka Extension and Amendment) Act, 1962 (Karnataka Act 7 of 1963), or application under section 95 of the Code of Civil Procedure, 1908:\n\n' +
      'Proper fee: An amount of one-half the scale of fee prescribed in Article 1 on the amount or compensation claimed.',
    summary:
      'One-half of the Article 1 ad valorem scale on the amount or compensation claimed in applications under Section 26 of the Provincial Insolvency Act, 1920 or Section 95 of the CPC, 1908.',
  },
  {
    id: `${ACT_ID}/schedule-i-article-4`,
    actId: ACT_ID,
    sectionType: 'schedule',
    number: 'I, Art. 4',
    title: 'Memorandum of appeal under the Indian Succession Act, 1925',
    fullText:
      'Article 4 — Memorandum of appeal against order in proceedings under the Indian Succession Act, 1925:\n\n' +
      'Proper fee: An amount of one-half the scale of fee prescribed in Article 1 on the amount or value of the subject-matter.',
    summary:
      'One-half of the Article 1 ad valorem scale on the amount or value of the subject-matter.',
  },
  {
    id: `${ACT_ID}/schedule-i-article-5`,
    actId: ACT_ID,
    sectionType: 'schedule',
    number: 'I, Art. 5',
    title: 'Application for review of judgment (presented before the ninetieth day)',
    fullText:
      'Article 5 — Application for review of judgment, if presented before the ninetieth day from the date of the decree:\n\n' +
      'Proper fee: One-half of the fee leviable on the plaint or memorandum of appeal.',
    summary:
      'One-half of the fee leviable on the plaint or memorandum of appeal when presented before the 90th day (days 1 to 89) from the date of the decree.',
  },
  {
    id: `${ACT_ID}/schedule-i-article-5a`,
    actId: ACT_ID,
    sectionType: 'schedule',
    number: 'I, Art. 5A',
    title: 'Application for review of judgment (presented on or after the ninetieth day)',
    fullText:
      'Article 5A — Application for review of judgment, if presented on or after the ninetieth day from the date of the decree:\n\n' +
      'Proper fee: The fee leviable on the plaint or memorandum of appeal.',
    summary:
      'Full fee leviable on the plaint or memorandum of appeal when presented on or after the 90th day from the date of the decree.',
  },
  {
    id: `${ACT_ID}/schedule-i-article-5aa`,
    actId: ACT_ID,
    sectionType: 'schedule',
    number: 'I, Art. 5AA',
    title: 'Application for review of order of the Karnataka Administrative Tribunal',
    fullText:
      'Article 5AA — Application for review of order of the Karnataka Administrative Tribunal:\n\n' +
      'Proper fee: Twenty rupees.\n\n' +
      '[Inserted by Act 5 of 1989 w.e.f. 9.2.1989.]',
    summary:
      'Fixed fee of Rs. 20 for an application for review of an order of the Karnataka Administrative Tribunal.',
  },
  {
    id: `${ACT_ID}/schedule-i-article-6`,
    actId: ACT_ID,
    sectionType: 'schedule',
    number: 'I, Art. 6',
    title: 'Probate and letters of administration',
    fullText:
      'Article 6 — Probate of a will or letters of administration with or without will annexed:\n\n' +
      '(a) When the amount or value of the property in respect of which the grant of probate or letters is made exceeds one thousand rupees, on the part of the amount or value in excess of one thousand rupees, up to three lakhs of rupees — Three per cent.\n' +
      '(b) When the amount or value of the property in respect of which the grant of probate or letters is made exceeds three lakhs of rupees, or the part of amount or value in excess of three lakhs of rupees — Five per cent or rupees thirty thousand whichever is less.\n\n' +
      '[Substituted by Act 12 of 2000 w.e.f. 27.4.2000.]',
    summary:
      'Nil on the first Rs. 1,000. 3% on the part from Rs. 1,000 to Rs. 3 lakh. On the part above Rs. 3 lakh, 5% or Rs. 30,000, whichever is less. Succession certificates are under Article 7.',
  },
] as const;
