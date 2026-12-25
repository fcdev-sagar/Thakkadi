import type { SectionContent } from '@/lib/converter/section-types';

export const CRPC_SECTIONS: readonly SectionContent[] = [
  {
    slug: 'crpc-41a',
    pair: 'crpc-bnss',
    oldRef: '41A',
    title: 'CrPC 41A in BNSS: police notice is now 35(3)',
    description:
      'CrPC 41A (notice of appearance before a police officer) corresponds to BNSS 35(3) to 35(6). Only one cross-reference changes. Both texts quoted.',
    oldQuotes: [
      {
        law: 'crpc',
        section: '41A',
        blocks: [
          {
            label: '(1)',
            parts: [
              { text: 'The police officer shall, in all cases where the arrest of a person is not required under ' },
              { text: 'the provisions of ', mark: 'removed' },
              { text: 'sub-section (1)' },
              { text: ' of section 41,', mark: 'removed' },
              {
                text: ' issue a notice directing the person against whom a reasonable complaint has been made, or credible information has been received, or a reasonable suspicion exists that he has committed a cognizable offence, to appear before him or at such other place as may be specified in the notice.',
              },
            ],
          },
          {
            label: '(2)',
            parts: [{ text: 'Where such a notice is issued to any person, it shall be the duty of that person to comply with the terms of the notice.' }],
          },
          {
            label: '(3)',
            parts: [
              {
                text: 'Where such person complies and continues to comply with the notice, he shall not be arrested in respect of the offence referred to in the notice unless, for reasons to be recorded, the police officer is of the opinion that he ought to be arrested.',
              },
            ],
          },
          {
            label: '(4)',
            parts: [
              {
                text: 'Where such person, at any time, fails to comply with the terms of the notice or is unwilling to identify himself, the police officer may, subject to such orders as may have been passed by a competent Court in this behalf, arrest him for the offence mentioned in the notice.',
              },
            ],
          },
        ],
      },
    ],
    newQuotes: [
      {
        law: 'bnss',
        section: '35',
        blocks: [
          {
            label: '(3)',
            parts: [
              {
                text: 'The police officer shall, in all cases where the arrest of a person is not required under sub-section (1) issue a notice directing the person against whom a reasonable complaint has been made, or credible information has been received, or a reasonable suspicion exists that he has committed a cognizable offence, to appear before him or at such other place as may be specified in the notice.',
              },
            ],
          },
          {
            label: '(4)',
            parts: [{ text: 'Where such a notice is issued to any person, it shall be the duty of that person to comply with the terms of the notice.' }],
          },
          {
            label: '(5)',
            parts: [
              {
                text: 'Where such person complies and continues to comply with the notice, he shall not be arrested in respect of the offence referred to in the notice unless, for reasons to be recorded, the police officer is of the opinion that he ought to be arrested.',
              },
            ],
          },
          {
            label: '(6)',
            parts: [
              {
                text: 'Where such person, at any time, fails to comply with the terms of the notice or is unwilling to identify himself, the police officer may, subject to such orders as may have been passed by a competent Court in this behalf, arrest him for the offence mentioned in the notice.',
              },
            ],
          },
        ],
        notQuoted:
          'Sub-sections (1), (2) and (7) of BNSS 35 are not quoted. Sub-section (1) lists when police may arrest without a warrant. Sub-section (7) needs prior permission of an officer not below Deputy Superintendent of Police. It applies to an offence punishable with imprisonment of less than three years. The person must be infirm or above sixty years of age.',
      },
    ],
    changes: [
      {
        heading: 'Wording',
        text: 'Old sub-sections (2), (3) and (4) match BNSS 35(4), (5) and (6) word for word. Only the first sub-section differs.',
      },
      {
        heading: 'Cross-reference',
        text: 'The old first sub-section points to "sub-section (1) of section 41". The new one says only "sub-section (1)", which is the arrest power in the same BNSS section. The words "the provisions of" are also gone.',
      },
      {
        heading: 'Where it sits',
        text: 'CrPC 41A was a section of its own with four sub-sections. In the BNSS they become sub-sections (3) to (6) of section 35. They come after the arrest powers in (1) and (2).',
      },
      {
        heading: 'Next to it',
        text: 'BNSS 35(7) sits right after these four sub-sections. It is not part of the match for CrPC 41A.',
      },
    ],
    neighbours: [
      { ref: '41', why: 'Lists when police may arrest without a warrant. The official table marks it as changed.' },
      { ref: '41B', why: 'The procedure of arrest and the duties of the officer making the arrest.' },
      { ref: '41D', why: 'The right of an arrested person to meet an advocate during interrogation.' },
      { ref: '42', why: 'Arrest when a person refuses to give a name and residence.' },
      { ref: '43', why: 'Arrest by a private person and the procedure after it.' },
    ],
    faqs: [
      {
        question: 'Can police arrest me if I obey a notice under BNSS 35(3)?',
        answer:
          'Not as a rule. BNSS 35(5) says a person who complies and keeps complying shall not be arrested. The officer may still arrest, but only for reasons to be recorded.',
      },
      {
        question: 'What if I do not follow the notice?',
        answer:
          'Under BNSS 35(6), the police officer may arrest you for the offence in the notice. This applies if you fail to comply or will not identify yourself. Court orders on the matter still apply.',
      },
      {
        question: 'Does CrPC 41A still apply to investigations that began before 1 July 2024?',
        answer:
          'BNSS section 531(2)(a) covers an investigation pending just before the BNSS began. It is continued under the old Code.',
      },
    ],
  },
  {
    slug: 'crpc-125',
    pair: 'crpc-bnss',
    oldRef: '125',
    title: 'CrPC 125 in BNSS: maintenance is now 144',
    description:
      'CrPC 125 (order for maintenance of wives, children and parents) corresponds to BNSS 144. The word "minor" is dropped in clause (b). Texts quoted.',
    oldQuotes: [
      {
        law: 'crpc',
        section: '125',
        blocks: [
          {
            label: '(1) who is covered',
            parts: [
              { text: 'If any person having sufficient means neglects or refuses to maintain- (a) his wife, unable to maintain herself, or (b) his legitimate or illegitimate ' },
              { text: 'minor ', mark: 'removed' },
              {
                text: 'child, whether married or not, unable to maintain itself, or (c) his legitimate or illegitimate child (not being a married daughter) who has attained majority, where such child is, by reason of any physical or mental abnormality or injury unable to maintain itself, or (d) his father or mother, unable to maintain himself or herself,',
              },
            ],
          },
          {
            label: '(1) the order',
            parts: [
              {
                text: 'a Magistrate of the first class may, upon proof of such neglect or refusal, order such person to make a monthly allowance for the maintenance of his wife or such child, father or mother, at such monthly rate as such Magistrate thinks fit and to pay the same to such person as the Magistrate may from time to time direct:',
              },
            ],
          },
          {
            label: '(1) first proviso',
            parts: [
              { text: 'Provided that the Magistrate may order the father of a ' },
              { text: 'minor ', mark: 'removed' },
              {
                text: 'female child referred to in clause (b) to make such allowance, until she attains her majority, if the Magistrate is satisfied that the husband of such ',
              },
              { text: 'minor ', mark: 'removed' },
              { text: 'female child, if married, is not possessed of sufficient means:' },
            ],
          },
          {
            label: '(1) second and third provisos',
            parts: [
              {
                text: 'Provided further that the Magistrate may, during the pendency of the proceeding regarding monthly allowance for the maintenance under this sub-section, order such person to make a monthly allowance for the interim maintenance of his wife or such child, father or mother, and the expenses of such proceeding which the Magistrate considers reasonable, and to pay the same to such person as the Magistrate may from time to time direct: Provided also that an application for the monthly allowance for the interim maintenance and expenses of proceeding under the second proviso shall, as far as possible, be disposed of within sixty days from the date of the service of notice of the application to such person.',
              },
            ],
          },
          {
            label: '(1) explanation',
            parts: [
              { text: 'Explanation.-For the purposes of this Chapter,' },
              {
                text: '- (a) “minor” means a person who, under the provisions of the Indian Majority Act, 1875 (9 of 1875) is deemed not to have attained his majority; (b)',
                mark: 'removed',
              },
              {
                text: ' “wife” includes a woman who has been divorced by, or has obtained a divorce from, her husband and has not remarried.',
              },
            ],
          },
          {
            label: '(2)',
            parts: [
              {
                text: 'Any such allowance for the maintenance or interim maintenance and expenses of proceeding shall be payable from the date of the order, or, if so ordered, from the date of the application for maintenance or interim maintenance and expenses of proceeding, as the case may be.',
              },
            ],
          },
        ],
        notQuoted:
          'Sub-sections (3) to (5) are not quoted. They cover non-payment of the allowance. They also cover the one-year limit for an application to levy an amount due. They cover when a wife loses the allowance.',
      },
    ],
    newQuotes: [
      {
        law: 'bnss',
        section: '144',
        blocks: [
          {
            label: '(1) who is covered',
            parts: [
              {
                text: 'If any person having sufficient means neglects or refuses to maintain- (a) his wife, unable to maintain herself; or (b) his legitimate or illegitimate child, whether married or not, unable to maintain itself; or (c) his legitimate or illegitimate child (not being a married daughter) who has attained majority, where such child is, by reason of any physical or mental abnormality or injury unable to maintain itself; or (d) his father or mother, unable to maintain himself or herself,',
              },
            ],
          },
          {
            label: '(1) the order',
            parts: [
              {
                text: 'a Magistrate of the first class may, upon proof of such neglect or refusal, order such person to make a monthly allowance for the maintenance of his wife or such child, father or mother, at such monthly rate as such Magistrate thinks fit and to pay the same to such person as the Magistrate may from time to time direct:',
              },
            ],
          },
          {
            label: '(1) first proviso',
            parts: [
              {
                text: 'Provided that the Magistrate may order the father of a female child referred to in clause (b) to make such allowance, until she attains her majority, if the Magistrate is satisfied that the husband of such female child, if married, is not possessed of sufficient means:',
              },
            ],
          },
          {
            label: '(1) second and third provisos',
            parts: [
              {
                text: 'Provided further that the Magistrate may, during the pendency of the proceeding regarding monthly allowance for the maintenance under this sub-section, order such person to make a monthly allowance for the interim maintenance of his wife or such child, father or mother, and the expenses of such proceeding which the Magistrate considers reasonable, and to pay the same to such person as the Magistrate may from time to time direct: Provided also that an application for the monthly allowance for the interim maintenance and expenses of proceeding under the second proviso shall, as far as possible, be disposed of within sixty days from the date of the service of notice of the application to such person.',
              },
            ],
          },
          {
            label: '(1) explanation',
            parts: [
              { text: 'Explanation.-For the purposes of this Chapter,' },
              {
                text: ' "wife" includes a woman who has been divorced by, or has obtained a divorce from, her husband and has not remarried.',
              },
            ],
          },
          {
            label: '(2)',
            parts: [
              {
                text: 'Any such allowance for the maintenance or interim maintenance and expenses of proceeding shall be payable from the date of the order, or, if so ordered, from the date of the application for maintenance or interim maintenance and expenses of proceeding, as the case may be.',
              },
            ],
          },
        ],
        notQuoted:
          'Sub-sections (3) to (5) are not quoted. They cover non-payment of the allowance. They also cover the one-year limit for an application to levy an amount due. They cover when a wife loses the allowance.',
      },
    ],
    changes: [
      {
        heading: 'Wording',
        text: 'In clause (b) the old law says "minor child". The new law says "child". The same word is gone from the first proviso, where the old law says "minor female child". A child still means a person below eighteen. BNSS section 2(2) takes that meaning from BNS section 2(3). An adult child is covered only under clause (c).',
      },
      {
        heading: 'Explanation',
        text: 'The old Explanation has two parts. Part (a) defines "minor" by the Indian Majority Act, 1875. Part (b) defines "wife". The new Explanation keeps only the meaning of "wife".',
      },
      {
        heading: 'Interim maintenance',
        text: 'The interim maintenance provisos are word for word the same. An application is still to be disposed of, as far as possible, within sixty days of service of notice.',
      },
      {
        heading: 'Start date',
        text: 'Sub-section (2) is word for word the same. The allowance is payable from the date of the order. If so ordered, it is payable from the date of the application.',
      },
    ],
    neighbours: [
      { ref: '126', why: 'The procedure for these maintenance proceedings.' },
      { ref: '127', why: 'How an allowance order can be altered.' },
      { ref: '128', why: 'How an order of maintenance is enforced.' },
      { ref: '124', why: 'Security for the unexpired period of a bond. The official table marks it as changed.' },
      { ref: '123', why: 'Power to release persons imprisoned for failing to give security.' },
    ],
    faqs: [
      {
        question: 'Who can claim maintenance under BNSS 144?',
        answer:
          'A wife, a child, or a father or mother who cannot maintain themselves. A child means a person below eighteen. An adult child needs a physical or mental abnormality or injury that stops self-support, and a married daughter is excluded. The person must have sufficient means and neglect or refuse to maintain them. A Magistrate of the first class decides.',
      },
      {
        question: 'Can interim maintenance be ordered while the case is pending?',
        answer:
          'Yes. The second proviso lets the Magistrate order interim maintenance and the expenses of the proceeding. The same proviso is in CrPC 125. It asks for a decision within sixty days, as far as possible.',
      },
      {
        question: 'Does a pending CrPC 125 case continue under the old law?',
        answer:
          'BNSS section 531(2)(a) covers an application, trial or inquiry pending just before the BNSS began. It is continued under the old Code.',
      },
    ],
  },
  {
    slug: 'crpc-154',
    pair: 'crpc-bnss',
    oldRef: '154',
    title: 'CrPC 154 in BNSS: FIR is now section 173',
    description:
      'CrPC 154 (information in cognizable cases, the FIR) corresponds to BNSS 173. The new section adds electronic information and a preliminary enquiry.',
    oldQuotes: [
      {
        law: 'crpc',
        section: '154',
        blocks: [
          {
            label: '(1)',
            parts: [
              {
                text: 'Every information relating to the commission of a cognizable offence, if given orally to an officer in charge of a police station, shall be reduced to writing by him or under his direction, and be read over to the informant; and every such information, whether given in writing or reduced to writing as aforesaid, shall be signed by the person giving it, and the substance thereof shall be entered in a book to be kept by such officer in such form as the State Government may prescribe in this behalf:',
              },
            ],
          },
          {
            label: '(2)',
            parts: [{ text: 'A copy of the information as recorded under sub-section (1) shall be given forthwith, free of cost, to the informant.' }],
          },
          {
            label: '(3)',
            parts: [
              { text: 'Any person aggrieved by a refusal on the part of an officer in charge of a police station to record the information referred to in sub-section (1) may send the substance of such information, in writing and by post, to the Superintendent of Police concerned who, if satisfied that such information discloses the commission of a cognizable offence, shall either investigate the case himself or direct an investigation to be made by any police officer subordinate to him, in the manner provided by this ' },
              { text: 'Code', mark: 'removed' },
              { text: ', and such officer shall have all the powers of an officer in charge of the police station in relation to that offence.' },
            ],
          },
        ],
        notQuoted:
          'The provisos to sub-section (1) are not quoted. They say how information from a woman, or from a disabled person, is to be recorded. They name offences under the Indian Penal Code.',
      },
    ],
    newQuotes: [
      {
        law: 'bnss',
        section: '173',
        blocks: [
          {
            label: '(1) how information is given',
            parts: [
              { text: 'Every information relating to the commission of a cognizable offence, ' },
              { text: 'irrespective of the area where the offence is committed, may be given orally or by electronic communication', mark: 'added' },
              { text: ' to an officer in charge of a police station, ' },
              { text: 'and if given- (i) orally,', mark: 'added' },
              {
                text: ' it shall be reduced to writing by him or under his direction, and be read over to the informant; and every such information, whether given in writing or reduced to writing as aforesaid, shall be signed by the person giving it; ',
              },
              { text: '(ii) by electronic communication, it shall be taken on record by him on being signed within three days by the person giving it,', mark: 'added' },
            ],
          },
          {
            label: '(1) the register',
            parts: [
              { text: 'and the substance thereof shall be entered in a book to be kept by such officer in such form as the State Government may ' },
              { text: 'by rules ', mark: 'added' },
              { text: 'prescribe in this behalf:' },
            ],
          },
          {
            label: '(2)',
            parts: [
              { text: 'A copy of the information as recorded under sub-section (1) shall be given forthwith, free of cost, to the informant' },
              { text: ' or the victim', mark: 'added' },
              { text: '.' },
            ],
          },
          {
            label: '(3)',
            parts: [
              {
                text: 'Without prejudice to the provisions contained in section 175, on receipt of information relating to the commission of any cognizable offence, which is made punishable for three years or more but less than seven years, the officer in charge of the police station may with the prior permission from an officer not below the rank of Deputy Superintendent of Police, considering the nature and gravity of the offence,- (i) proceed to conduct preliminary enquiry to ascertain whether there exists a prima facie case for proceeding in the matter within a period of fourteen days; or (ii) proceed with investigation when there exists a prima facie case.',
                mark: 'added',
              },
            ],
          },
          {
            label: '(4)',
            parts: [
              { text: 'Any person aggrieved by a refusal on the part of an officer in charge of a police station to record the information referred to in sub-section (1), may send the substance of such information, in writing and by post, to the Superintendent of Police concerned who, if satisfied that such information discloses the commission of a cognizable offence, shall either investigate the case himself or direct an investigation to be made by any police officer subordinate to him, in the manner provided by this ' },
              { text: 'Sanhita', mark: 'added' },
              { text: ', and such officer shall have all the powers of an officer in charge of the police station in relation to that offence' },
              { text: ' failing which such aggrieved person may make an application to the Magistrate', mark: 'added' },
              { text: '.' },
            ],
          },
        ],
        notQuoted:
          'The provisos to sub-section (1) are not quoted. They say how information from a woman, or from a disabled person, is to be recorded. They name offences under the Bharatiya Nyaya Sanhita, 2023.',
      },
    ],
    changes: [
      {
        heading: 'Electronic information',
        text: 'The new text says information may be given orally or by electronic communication, whatever the area of the offence. Electronic information is taken on record once the person signs it within three days. The table flags this as 173(1)(ii).',
      },
      {
        heading: 'New sub-section (3)',
        text: 'This covers offences punishable for three years or more but less than seven. The officer needs prior permission from an officer not below Deputy Superintendent of Police. He may then hold a preliminary enquiry within fourteen days. The old section has nothing like it. The table flags it as 173(3).',
      },
      {
        heading: 'Copy of the FIR',
        text: 'The free copy goes to "the informant or the victim". The old section says only "the informant".',
      },
      {
        heading: 'Refusal to record',
        text: 'The old sub-section (3) became BNSS 173(4). The new one adds a step. If the Superintendent of Police does not act, the person may apply to the Magistrate. The word "Code" becomes "Sanhita".',
      },
    ],
    neighbours: [
      { ref: '155', why: 'Information about non-cognizable cases. The official table marks it as changed.' },
      { ref: '156(1)', why: 'The power of the officer in charge of a police station to investigate a cognizable case.' },
      { ref: '156(3)', why: 'A Magistrate can order such an investigation.' },
      { ref: '157', why: 'The procedure for investigation, once the police suspect an offence.' },
      { ref: '151', why: 'Arrest to prevent the commission of cognizable offences.' },
    ],
    faqs: [
      {
        question: 'Can I give information about an offence by electronic communication under BNSS 173?',
        answer:
          'Yes. BNSS 173(1) says information may be given orally or by electronic communication. It is taken on record when the person signs it within three days. The old section does not mention electronic communication.',
      },
      {
        question: 'What if the police refuse to record my information?',
        answer:
          'Send the substance in writing and by post to the Superintendent of Police. Under BNSS 173(4), if he does not act, you may apply to the Magistrate. The old law has no such step.',
      },
      {
        question: 'Does CrPC 154 still apply to investigations that began before 1 July 2024?',
        answer:
          'BNSS section 531(2)(a) covers an investigation pending just before the BNSS began. It is continued under the old Code.',
      },
    ],
  },
  {
    slug: 'crpc-156-3',
    pair: 'crpc-bnss',
    oldRef: '156(3)',
    title: 'CrPC 156(3) in BNSS: now section 175(3)',
    description:
      'CrPC 156(3) (a Magistrate orders an investigation) corresponds to BNSS 175(3). The new text adds an affidavit and an inquiry before the order.',
    oldQuotes: [
      {
        law: 'crpc',
        section: '156',
        blocks: [
          {
            label: '(3)',
            parts: [
              { text: 'Any Magistrate empowered under section ' },
              { text: '190', mark: 'removed' },
              { text: ' may order such an investigation as above-mentioned.' },
            ],
          },
        ],
        notQuoted:
          'Sub-sections (1) and (2) are not quoted. Sub-section (1) lets an officer in charge of a police station investigate a cognizable case without a Magistrate order. Sub-section (2) says such a proceeding cannot be questioned on the ground that the officer was not empowered.',
      },
    ],
    newQuotes: [
      {
        law: 'bnss',
        section: '175',
        blocks: [
          {
            label: '(3)',
            parts: [
              { text: 'Any Magistrate empowered under section ' },
              { text: '210', mark: 'added' },
              { text: ' may, ' },
              {
                text: 'after considering the application supported by an affidavit made under sub-section (4) of section 173, and after making such inquiry as he thinks necessary and submission made in this regard by the police officer, ',
                mark: 'added',
              },
              { text: 'order such an investigation as above-mentioned.' },
            ],
          },
          {
            label: '(4)',
            parts: [
              {
                text: 'Any Magistrate empowered under section 210, may, upon receiving a complaint against a public servant arising in course of the discharge of his official duties, order investigation, subject to- (a) receiving a report containing facts and circumstances of the incident from the officer superior to him; and (b) after consideration of the assertions made by the public servant as to the situation that led to the incident so alleged.',
                mark: 'added',
              },
            ],
          },
        ],
        notQuoted:
          'Sub-sections (1) and (2) are not quoted. Sub-section (1) adds a proviso that the Superintendent of Police may require the Deputy Superintendent of Police to investigate.',
      },
    ],
    changes: [
      {
        heading: 'Before the order',
        text: 'The new text lists what the Magistrate does first. He considers the application with its affidavit. He makes such inquiry as he thinks necessary. He considers the police officer\'s submission.',
      },
      {
        heading: 'Cross-references',
        text: 'The old text names section 190. The new text names section 210. The new text also points to sub-section (4) of section 173.',
      },
      {
        heading: 'Table entry',
        text: 'The government table does not mark this row as changed. The quoted words show the added steps.',
      },
      {
        heading: 'New sub-section (4)',
        text: 'BNSS 175(4) is a separate rule. It covers a complaint against a public servant for acts in the course of official duties. The old section has no sub-section like it.',
      },
    ],
    neighbours: [
      { ref: '156(1)', why: 'The power of the police to investigate a cognizable case without a Magistrate order.' },
      { ref: '156(2)', why: 'Such a proceeding cannot be questioned for lack of power to investigate.' },
      { ref: '154', why: 'Information in cognizable cases, and what to do if the police refuse to record it.' },
      { ref: '157', why: 'The procedure for investigation. The official table marks it as changed.' },
      { ref: '190', why: 'Cognizance of offences by Magistrates. The official table marks it as changed.' },
    ],
    faqs: [
      {
        question: 'What must a Magistrate do before ordering an investigation under BNSS 175(3)?',
        answer:
          'He must consider the application supported by an affidavit. He must make such inquiry as he thinks necessary. He must consider the police officer\'s submission. CrPC 156(3) lists none of these steps.',
      },
      {
        question: 'Which Magistrates can order the investigation?',
        answer: 'Those empowered under section 210 of the BNSS. In the old law, those empowered under section 190 of the CrPC.',
      },
      {
        question: 'Does CrPC 156(3) still apply to applications filed before 1 July 2024?',
        answer:
          'BNSS section 531(2)(a) covers an application pending just before the BNSS began. It is continued under the old Code.',
      },
    ],
  },
  {
    slug: 'crpc-438',
    pair: 'crpc-bnss',
    oldRef: '438',
    title: 'CrPC 438 in BNSS: bail on arrest is now 482',
    description:
      'CrPC 438 (direction for bail to a person apprehending arrest) corresponds to BNSS 482. Sub-section (4) updates the rape-offence cross-references.',
    oldQuotes: [
      {
        law: 'crpc',
        section: '438',
        blocks: [
          {
            label: '(1)',
            parts: [
              {
                text: 'When any person has reason to believe that he may be arrested on an accusation of having committed a non-bailable offence, he may apply to the High Court or the Court of Session for a direction under this section; and that Court may, if it thinks fit, direct that in the event of such arrest, he shall be released on bail.',
              },
            ],
          },
          {
            label: '(2)',
            parts: [
              {
                text: 'When the High Court or the Court of Session makes a direction under sub-section (1), it may include such conditions in such directions in the light of the facts of the particular case, as it may think fit, including- (i) a condition that the person shall make himself available for interrogation by a police officer as and when required; (ii) a condition that the person shall not, directly or indirectly, make any inducement, threat or promise to any person acquainted with the facts of the case so as to dissuade him from disclosing such facts to the Court or to any police officer; (iii) a condition that the person shall not leave India without the previous permission of the Court; (iv) such other condition as may be imposed under sub-section (3) of section ',
              },
              { text: '437', mark: 'removed' },
              { text: ', as if the bail were granted under that section.' },
            ],
          },
          {
            label: '(3)',
            parts: [
              {
                text: 'If such person is thereafter arrested without warrant by an officer in charge of a police station on such accusation, and is prepared either at the time of arrest or at any time while in the custody of such officer to give bail, he shall be released on bail; and if a Magistrate taking cognizance of such offence decides that a warrant should be issued in the first instance against that person, he shall issue a bailable warrant in ',
              },
              { text: 'confirmity', mark: 'removed' },
              { text: ' with the direction of the Court under sub-section (1).' },
            ],
          },
          {
            label: '(4)',
            parts: [
              {
                text: 'Nothing in this section shall apply to any case involving the arrest of any person on accusation of having committed an offence under ',
              },
              {
                text: 'sub-section (3) of section 376 or section 376AB or section 376DA or section 376DB of the Indian Penal Code (45 of 1860)',
                mark: 'removed',
              },
              { text: '.' },
            ],
          },
        ],
      },
    ],
    newQuotes: [
      {
        law: 'bnss',
        section: '482',
        blocks: [
          {
            label: '(1)',
            parts: [
              {
                text: 'When any person has reason to believe that he may be arrested on an accusation of having committed a non-bailable offence, he may apply to the High Court or the Court of Session for a direction under this section; and that Court may, if it thinks fit, direct that in the event of such arrest, he shall be released on bail.',
              },
            ],
          },
          {
            label: '(2)',
            parts: [
              {
                text: 'When the High Court or the Court of Session makes a direction under sub-section (1), it may include such conditions in such directions in the light of the facts of the particular case, as it may think fit, including- (i) a condition that the person shall make himself available for interrogation by a police officer as and when required; (ii) a condition that the person shall not, directly or indirectly, make any inducement, threat or promise to any person acquainted with the facts of the case so as to dissuade him from disclosing such facts to the Court or to any police officer; (iii) a condition that the person shall not leave India without the previous permission of the Court; (iv) such other condition as may be imposed under sub-section (3) of section ',
              },
              { text: '480', mark: 'added' },
              { text: ', as if the bail were granted under that section.' },
            ],
          },
          {
            label: '(3)',
            parts: [
              {
                text: 'If such person is thereafter arrested without warrant by an officer in charge of a police station on such accusation, and is prepared either at the time of arrest or at any time while in the custody of such officer to give bail, he shall be released on bail; and if a Magistrate taking cognizance of such offence decides that a warrant should be issued in the first instance against that person, he shall issue a bailable warrant in ',
              },
              { text: 'conformity', mark: 'added' },
              { text: ' with the direction of the Court under sub-section (1).' },
            ],
          },
          {
            label: '(4)',
            parts: [
              {
                text: 'Nothing in this section shall apply to any case involving the arrest of any person on accusation of having committed an offence under ',
              },
              {
                text: 'section 65 and sub-section (2) of section 70 of the Bharatiya Nyaya Sanhita, 2023',
                mark: 'added',
              },
              { text: '.' },
            ],
          },
        ],
      },
    ],
    changes: [
      {
        heading: 'Same core',
        text: 'Sub-section (1), the list of conditions in (2), and the release on arrest in (3) read the same. The two Courts and the "reason to believe" test are unchanged.',
      },
      {
        heading: 'Cross-reference',
        text: 'Condition (iv) in sub-section (2) points to the bail conditions in section 437 of the old Code. The new text points to section 480 of the BNSS.',
      },
      {
        heading: 'Spelling',
        text: 'The old sub-section (3) prints "confirmity". The new text prints "conformity". The meaning is the same.',
      },
      {
        heading: 'Sub-section (4) bar',
        text: 'CrPC 438(4), inserted in 2018, already barred anticipatory bail for IPC sections 376(3), 376AB, 376DA and 376DB. BNSS 482(4) now names section 65 and section 70(2) of the Bharatiya Nyaya Sanhita, 2023. The new bar is wider. BNS 70(2) covers gang rape of a woman under eighteen. IPC 376DA and 376DB stopped at sixteen and twelve. Notice it prints "and" where CrPC 438(4) printed "or" between the listed offences.',
      },
    ],
    neighbours: [
      { ref: '437', why: 'When bail may be taken in a case of a non-bailable offence. The official table marks it as changed.' },
      { ref: '439', why: 'Special powers of the High Court or Court of Session regarding bail.' },
      { ref: '436', why: 'The cases in which bail has to be taken.' },
      { ref: '436A', why: 'The maximum period an undertrial prisoner can be detained. The official table marks it as changed.' },
      { ref: '437A', why: 'Bail that requires the accused to appear before the next appellate Court.' },
    ],
    faqs: [
      {
        question: 'Which court do I apply to under BNSS 482 if I fear arrest?',
        answer:
          'The High Court or the Court of Session. The person must have reason to believe he may be arrested on an accusation of a non-bailable offence. That Court may direct that he be released on bail if arrested.',
      },
      {
        question: 'Does BNSS 482 apply to every offence?',
        answer:
          'No. CrPC 438(4) already barred anticipatory bail from 2018 for accusations under IPC sections 376(3), 376AB, 376DA and 376DB. BNSS 482(4) bars it for BNS section 65 and section 70(2). This is wider, because BNS 70(2) covers gang rape of a woman under eighteen, not only under sixteen.',
      },
      {
        question: 'Is a CrPC 438 application filed before 1 July 2024 decided under the old Code?',
        answer:
          'BNSS section 531(2)(a) covers an application pending just before the BNSS began. It is disposed of under the old Code.',
      },
    ],
  },
  {
    slug: 'crpc-482',
    pair: 'crpc-bnss',
    oldRef: '482',
    title: 'CrPC 482 in BNSS: inherent powers are now 528',
    description:
      'CrPC 482 (saving of inherent powers of the High Court) corresponds to BNSS 528. The text is the same, with "Sanhita" in place of "Code".',
    oldQuotes: [
      {
        law: 'crpc',
        section: '482',
        blocks: [
          {
            parts: [
              { text: 'Nothing in this ' },
              { text: 'Code', mark: 'removed' },
              {
                text: ' shall be deemed to limit or affect the inherent powers of the High Court to make such orders as may be necessary to give effect to any order under this ',
              },
              { text: 'Code', mark: 'removed' },
              { text: ', or to prevent abuse of the process of any Court or otherwise to secure the ends of justice.' },
            ],
          },
        ],
      },
    ],
    newQuotes: [
      {
        law: 'bnss',
        section: '528',
        blocks: [
          {
            parts: [
              { text: 'Nothing in this ' },
              { text: 'Sanhita', mark: 'added' },
              {
                text: ' shall be deemed to limit or affect the inherent powers of the High Court to make such orders as may be necessary to give effect to any order under this ',
              },
              { text: 'Sanhita', mark: 'added' },
              { text: ', or to prevent abuse of the process of any Court or otherwise to secure the ends of justice.' },
            ],
          },
        ],
      },
    ],
    changes: [
      {
        heading: 'Wording',
        text: 'Only the name of the law changes. "Code" appears twice in the old text. "Sanhita" takes its place twice in the new text.',
      },
      {
        heading: 'What it saves',
        text: 'Both sections save the inherent powers of the High Court. The purposes are the same. One is to give effect to any order under the law. Another is to prevent abuse of the process of any Court. The last is to secure the ends of justice.',
      },
      {
        heading: 'Where it sits',
        text: 'Each is a single section with no sub-sections. The number moves from 482 to 528. The government table does not mark this row as changed.',
      },
    ],
    neighbours: [
      { ref: '483', why: 'The duty of the High Court to supervise Courts of Judicial Magistrates. The official table marks it as changed.' },
      { ref: '484', why: 'Repeal and savings. The official table marks it as changed.' },
      { ref: '481', why: 'A public servant concerned in a sale may not purchase or bid for the property.' },
      { ref: '480', why: 'A practising pleader may not sit as a Magistrate in certain Courts.' },
      { ref: '479', why: 'Cases in which a Judge or Magistrate is personally interested.' },
    ],
    faqs: [
      {
        question: 'Does the BNSS keep the inherent powers of the High Court?',
        answer: 'Yes. BNSS 528 saves them in the same words as CrPC 482. Only "Code" becomes "Sanhita".',
      },
      {
        question: 'Is CrPC 482 still used for proceedings that began before 1 July 2024?',
        answer:
          'BNSS section 531(2)(a) keeps the old Code only for matters pending just before 1 July 2024. File a new petition under BNSS 528, even for an older case. The Allahabad and Kerala High Courts have held that the new law applies to new filings.',
      },
    ],
  },
];
