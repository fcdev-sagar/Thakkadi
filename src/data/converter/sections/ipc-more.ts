import type { SectionContent } from '@/lib/converter/section-types';

export const IPC_MORE_SECTIONS: readonly SectionContent[] = [
  {
    slug: 'ipc-354',
    pair: 'ipc-bns',
    oldRef: '354',
    title: 'IPC 354 is now BNS 74: outraging modesty',
    description:
      'IPC 354 (assault or criminal force to a woman to outrage her modesty) is now BNS 74. Same words, same one to five year term. Both texts quoted.',
    oldQuotes: [
      {
        law: 'ipc',
        section: '354',
        blocks: [
          {
            parts: [
              { text: 'Whoever assaults or uses criminal force to any woman, intending to outrage or knowing it to be likely that he will ' },
              { text: 'there by', mark: 'removed' },
              {
                text: ' outrage her modesty, shall be punished with imprisonment of either description for a term which shall not be less than one year but which may extend to five years, and shall also be liable to fine.',
              },
            ],
          },
        ],
      },
    ],
    newQuotes: [
      {
        law: 'bns',
        section: '74',
        blocks: [
          {
            parts: [
              { text: 'Whoever assaults or uses criminal force to any woman, intending to outrage or knowing it to be likely that he will ' },
              { text: 'thereby', mark: 'added' },
              {
                text: ' outrage her modesty, shall be punished with imprisonment of either description for a term which shall not be less than one year but which may extend to five years, and shall also be liable to fine.',
              },
            ],
          },
        ],
      },
    ],
    changes: [
      {
        heading: 'Wording',
        text: 'The two texts are the same. The only gap is that the old print has "there by" as two words and the new text has "thereby".',
      },
      {
        heading: 'Punishment',
        text: 'The term is the same. It is imprisonment of either description for at least one year and up to five years, and fine.',
      },
      {
        heading: 'Where it sits',
        text: 'IPC 354 was one section. BNS 74 is also one section, with no sub-sections.',
      },
    ],
    neighbours: [
      { ref: '354A', why: 'Sexual harassment and its punishment.' },
      { ref: '354B', why: 'Assault or criminal force to a woman with intent to disrobe her.' },
      { ref: '354C', why: 'Voyeurism.' },
      { ref: '354D', why: 'Stalking.' },
      { ref: '509', why: 'A word, gesture or act meant to insult the modesty of a woman.' },
    ],
    faqs: [
      {
        question: 'What is the minimum jail term under BNS 74?',
        answer: 'One year. The term may extend to five years, and the offender is also liable to fine. IPC 354 says the same.',
      },
      {
        question: 'Does IPC 354 still apply to an act from before 1 July 2024?',
        answer: 'Yes. BNS section 358(2) says the repeal does not affect an offence committed against the old Code, so IPC 354 still governs such an act.',
      },
    ],
  },
  {
    slug: 'ipc-376',
    pair: 'ipc-bns',
    oldRef: '376',
    title: 'IPC 376 is now BNS 64: punishment for rape',
    description:
      'IPC 376 (punishment for rape) is now BNS 64. The ten-year minimum is unchanged, and the under-sixteen rule, IPC 376(3), is BNS 65(1). Both texts quoted.',
    oldQuotes: [
      {
        law: 'ipc',
        section: '376',
        blocks: [
          {
            label: '(1)',
            parts: [
              {
                text: 'Whoever, except in the cases provided for in sub-section (2), commits rape, shall be punished with rigorous imprisonment of either description for a term which shall not be less than ten years, but which may extend to imprisonment for life, and shall also be liable to fine.',
              },
            ],
          },
          {
            label: '(2) (a) to (d)',
            parts: [
              {
                text: "Whoever,— (a) being a police officer, commits rape— (i) within the limits of the police station to which such police officer is appointed; or (ii) in the premises of any station house; or (iii) on a woman in such police officer's custody or in the custody of a police officer subordinate to such police officer; or (b) being a public servant, commits rape on a woman in such public servant's custody or in the custody of a public servant subordinate to such public servant; or (c) being a member of the armed forces deployed in an area by the Central or a State Government commits rape in such area; or (d) being on the management or on the staff of a jail, remand home or other place of custody established by or under any law for the time being in force or of a women's or children's institution, commits rape on any inmate of such jail, remand home, place or institution; or",
              },
            ],
          },
          {
            label: '(2) (f) to (h)',
            parts: [
              {
                text: '(f) being a relative, guardian or teacher of, or a person in a position of trust or authority towards the woman, commits rape on such woman; or (g) commits rape during communal or sectarian violence; or (h) commits rape on a woman knowing her to be pregnant; or',
              },
            ],
          },
          {
            label: '(2) (j) to (n) and the punishment',
            parts: [
              {
                text: "(j) commits rape, on a woman incapable of giving consent; or (k) being in a position of control or dominance over a woman, commits rape on such woman; or (l) commits rape on a woman suffering from mental or physical disability; or (m) while committing rape causes grievous bodily harm or maims or disfigures or endangers the life of a woman; or (n) commits rape repeatedly on the same woman, shall be punished with rigorous imprisonment for a term which shall not be less than ten years, but which may extend to imprisonment for life, which shall mean imprisonment for the remainder of that person's natural life, and shall also be liable to fine.",
              },
            ],
          },
          {
            label: '(3)',
            parts: [
              {
                text: "Whoever, commits rape on a woman under sixteen years of age shall be punished with rigorous imprisonment for a term which shall not be less than twenty years, but which may extend to imprisonment for life, which shall mean imprisonment for the remainder of that person's natural life, and shall also be liable to fine: Provided that such fine shall be just and reasonable to meet the medical expenses and rehabilitation of the victim: Provided further that any fine imposed under this sub-section shall be paid to the victim.",
              },
            ],
          },
        ],
        notQuoted:
          'Clause (e) of sub-section (2) is not quoted, because the printed copy shows its closing "or" out of place. Clause (i) is printed as omitted. The Explanation to sub-section (2), with its four definitions, is not quoted.',
      },
    ],
    newQuotes: [
      {
        law: 'bns',
        section: '64',
        blocks: [
          {
            label: '(1)',
            parts: [
              {
                text: 'Whoever, except in the cases provided for in sub-section (2), commits rape, shall be punished with rigorous imprisonment of either description for a term which shall not be less than ten years, but which may extend to imprisonment for life, and shall also be liable to fine.',
              },
            ],
          },
          {
            label: '(2) opening',
            parts: [{ text: 'Whoever,— (a) being a police officer, commits rape,—' }],
          },
          {
            label: '(2) (a)(i) to (m) and the punishment',
            parts: [
              {
                text: '(i) within the limits of the police station to which such police officer is appointed; or (ii) in the premises of any station house; or (iii) on a woman in such police officer’s custody or in the custody of a police officer subordinate to such police officer; or (b) being a public servant, commits rape on a woman in such public servant’s custody or in the custody of a public servant subordinate to such public servant; or (c) being a member of the armed forces deployed in an area by the Central ',
              },
              { text: 'Government ', mark: 'added' },
              {
                text: 'or a State Government commits rape in such area; or (d) being on the management or on the staff of a jail, remand home or other place of custody established by or under any law for the time being in force or of a women’s or children’s institution, commits rape on any inmate of such jail, remand home, place or institution; or (e) being on the management or on the staff of a hospital, commits rape on a woman in that hospital; or (f) being a relative, guardian or teacher of, or a person in a position of trust or authority towards the woman, commits rape on such woman; or (g) commits rape during communal or sectarian violence; or (h) commits rape on a woman knowing her to be pregnant; or (i) commits rape, on a woman incapable of giving consent; or (j) being in a position of control or dominance over a woman, commits rape on such woman; or (k) commits rape on a woman suffering from mental or physical disability; or (l) while committing rape causes grievous bodily harm or maims or disfigures or endangers the life of a woman; or (m) commits rape repeatedly on the same woman, shall be punished with rigorous imprisonment for a term which shall not be less than ten years, but which may extend to imprisonment for life, which shall mean imprisonment for the remainder of that person’s natural life, and shall also be liable to fine.',
              },
            ],
          },
        ],
        notQuoted: 'The Explanation to sub-section (2), with its four definitions, is not quoted.',
      },
      {
        law: 'bns',
        section: '65',
        blocks: [
          {
            label: '(1)',
            parts: [
              {
                text: 'Whoever, commits rape on a woman under sixteen years of age shall be punished with rigorous imprisonment for a term which shall not be less than twenty years, but which may extend to imprisonment for life, which shall mean imprisonment for the remainder of that person’s natural life, and shall also be liable to fine:',
              },
            ],
          },
          {
            label: '(1) provisos',
            parts: [
              {
                text: 'Provided that such fine shall be just and reasonable to meet the medical expenses and rehabilitation of the victim: Provided further that any fine imposed under this sub-section shall be paid to the victim.',
              },
            ],
          },
        ],
        notQuoted: 'Sub-section (2) of BNS 65, on a woman under twelve years of age, is not quoted.',
      },
    ],
    changes: [
      {
        heading: 'Basic punishment',
        text: 'Sub-section (1) is the same in both. It is rigorous imprisonment of not less than ten years, up to imprisonment for life, and fine.',
      },
      {
        heading: 'Listed cases',
        text: 'The listed cases in sub-section (2) carry the same punishment in both texts. Both texts have thirteen clauses. The old print shows clause (i) as omitted, so the later clauses carry new letters in BNS 64(2).',
      },
      {
        heading: 'Under sixteen',
        text: 'IPC 376(3) and BNS 65(1) read the same. Both set a minimum of twenty years, up to life, and fine, with the same two provisos on the fine.',
      },
      {
        heading: 'Small wording gap',
        text: 'BNS 64(2)(c) says "Central Government or a State Government". The old text says "Central or a State Government".',
      },
    ],
    neighbours: [
      { ref: '375', why: 'Defines rape.' },
      { ref: '376A', why: 'Punishment for causing death or a persistent vegetative state of the victim.' },
      { ref: '376AB', why: 'Punishment for rape on a woman under twelve years of age.' },
      { ref: '376D', why: 'Gang rape.' },
      { ref: '376E', why: 'Punishment for repeat offenders.' },
    ],
    faqs: [
      {
        question: 'What is the minimum punishment for rape under BNS 64(1)?',
        answer: 'Rigorous imprisonment of not less than ten years, which may extend to life, and fine. IPC 376(1) says the same.',
      },
      {
        question: 'Which BNS section covers rape of a woman under sixteen?',
        answer: 'BNS 65(1). It corresponds to IPC 376(3). Both set a minimum of twenty years and allow up to life.',
      },
    ],
  },
  {
    slug: 'ipc-379',
    pair: 'ipc-bns',
    oldRef: '379',
    title: 'IPC 379 is now BNS 303(2): theft punishment',
    description:
      'IPC 379 (punishment for theft) is now BNS 303(2). The three-year term stays, and a repeat conviction gets a one-year minimum. Both texts quoted.',
    oldQuotes: [
      {
        law: 'ipc',
        section: '379',
        blocks: [
          {
            parts: [
              {
                text: 'Whoever commits theft shall be punished with imprisonment of either description for a term which may extend to three years, or with fine, or with both.',
              },
            ],
          },
        ],
      },
    ],
    newQuotes: [
      {
        law: 'bns',
        section: '303',
        blocks: [
          {
            label: '(2)',
            parts: [
              {
                text: 'Whoever commits theft shall be punished with imprisonment of either description for a term which may extend to three years, or with fine, or with both',
              },
              {
                text: ' and in case of second or subsequent conviction of any person under this section, he shall be punished with rigorous imprisonment for a term which shall not be less than one year but which may extend to five years and with fine: Provided that in cases of theft where the value of the stolen property is less than five thousand rupees, and a person is convicted for the first time, shall upon return of the value of property or restoration of the stolen property, shall be punished with community service.',
                mark: 'added',
              },
            ],
          },
        ],
        notQuoted: 'Sub-section (1) of BNS 303 defines theft. It carries five explanations and illustrations, which are not quoted.',
      },
    ],
    changes: [
      {
        heading: 'Same first rule',
        text: 'The opening rule is word for word the same. It is imprisonment of either description for up to three years, or fine, or both.',
      },
      {
        heading: 'Repeat conviction',
        text: 'BNS 303(2) adds a rule for a second or later conviction. It is rigorous imprisonment of at least one year and up to five years, and fine.',
      },
      {
        heading: 'Community service',
        text: 'BNS 303(2) also adds a proviso. It covers a first-time offender where the value is under five thousand rupees. If the property is restored or its value returned, the punishment is community service.',
      },
      {
        heading: 'Table',
        text: 'The official table marks this row as changed.',
      },
    ],
    neighbours: [
      { ref: '378', why: 'Defines theft.' },
      { ref: '380', why: 'Theft in a dwelling house.' },
      { ref: '381', why: 'Theft by a clerk or servant of property in the master\'s possession.' },
      { ref: '382', why: 'Theft after preparation to cause death, hurt or restraint.' },
      { ref: '384', why: 'Punishment for extortion.' },
    ],
    faqs: [
      {
        question: 'Is there a punishment for repeat theft under the BNS?',
        answer: 'Yes. BNS 303(2) sets rigorous imprisonment of one to five years, and fine, for a second or later conviction. IPC 379 had no such rule.',
      },
      {
        question: 'Can a thief get community service instead of jail?',
        answer: 'Yes, under BNS 303(2), for a first-time offender where the property is worth under five thousand rupees. The property must be restored or its value returned.',
      },
      {
        question: 'Does IPC 379 apply to a theft before 1 July 2024?',
        answer: 'Yes. BNS section 358(2)(c) says the repeal does not affect any penalty incurred for an offence against the old Code.',
      },
    ],
  },
  {
    slug: 'ipc-406',
    pair: 'ipc-bns',
    oldRef: '406',
    title: 'IPC 406 is now BNS 316(2): breach of trust',
    description:
      'IPC 406 (punishment for criminal breach of trust) is now BNS 316(2). The longest term rises from three years to five. Both texts quoted.',
    oldQuotes: [
      {
        law: 'ipc',
        section: '406',
        blocks: [
          {
            parts: [
              {
                text: 'Whoever commits criminal breach of trust shall be punished with imprisonment of either description for a term which may extend to ',
              },
              { text: 'three', mark: 'removed' },
              { text: ' years, or with fine, or with both.' },
            ],
          },
        ],
      },
    ],
    newQuotes: [
      {
        law: 'bns',
        section: '316',
        blocks: [
          {
            label: '(2)',
            parts: [
              {
                text: 'Whoever commits criminal breach of trust shall be punished with imprisonment of either description for a term which may extend to ',
              },
              { text: 'five', mark: 'added' },
              { text: ' years, or with fine, or with both.' },
            ],
          },
        ],
        notQuoted:
          'Sub-section (1) of BNS 316 defines criminal breach of trust, with two explanations and illustrations. Sub-sections (3) to (5) are not quoted.',
      },
    ],
    changes: [
      {
        heading: 'Punishment',
        text: 'The longest term changes. IPC 406 says up to three years. BNS 316(2) says up to five years.',
      },
      {
        heading: 'Unchanged',
        text: 'The type of jail term is the same, imprisonment of either description. The choice of fine, or both, is the same.',
      },
      {
        heading: 'Where it sits',
        text: 'IPC 406 was a section of its own. BNS 316(2) is the second sub-section of the section that also defines the offence in sub-section (1).',
      },
    ],
    neighbours: [
      { ref: '405', why: 'Defines criminal breach of trust.' },
      { ref: '407', why: 'Criminal breach of trust by a carrier or similar person.' },
      { ref: '408', why: 'Criminal breach of trust by a clerk or servant.' },
      { ref: '409', why: 'Criminal breach of trust by a public servant, banker, merchant or agent.' },
      { ref: '403', why: 'Dishonest misappropriation of property.' },
    ],
    faqs: [
      {
        question: 'What is the maximum jail term for criminal breach of trust under BNS?',
        answer: 'Five years under BNS 316(2), or fine, or both. IPC 406 allowed up to three years.',
      },
      {
        question: 'Does the new law define criminal breach of trust in the same section?',
        answer: 'Yes. BNS 316(1) defines the offence, and BNS 316(2) gives the punishment. In the IPC these were two sections, 405 and 406.',
      },
    ],
  },
  {
    slug: 'ipc-498a',
    pair: 'ipc-bns',
    oldRef: '498A',
    title: 'IPC 498A is now BNS 85 and 86: cruelty',
    description:
      'IPC 498A (cruelty to a woman by her husband or his relative) corresponds to BNS 85 and 86. The offence and the meaning of cruelty are now split.',
    oldQuotes: [
      {
        law: 'ipc',
        section: '498A',
        blocks: [
          {
            label: 'Offence',
            parts: [
              {
                text: 'Whoever, being the husband or the relative of the husband of a woman, subjects such woman to cruelty shall be punished with imprisonment for a term which may extend to three years and shall also be liable to fine.',
              },
            ],
          },
          {
            label: 'Explanation',
            parts: [
              { text: 'Explanation.—For the purposes of ', mark: 'removed' },
              { text: 'this section', mark: 'removed' },
              {
                text: ', “cruelty” means— (a) any wilful conduct which is of such a nature as is likely to drive the woman to commit suicide or to cause grave injury or danger to life, limb or health (whether mental or physical) of the woman; or (b) harassment of the woman where such harassment is with a view to coercing her or any person related to her to meet any unlawful demand for any property or valuable security or is on account of failure by her or any person related to her to meet such demand.',
              },
            ],
          },
        ],
      },
    ],
    newQuotes: [
      {
        law: 'bns',
        section: '85',
        blocks: [
          {
            parts: [
              {
                text: 'Whoever, being the husband or the relative of the husband of a woman, subjects such woman to cruelty shall be punished with imprisonment for a term which may extend to three years and shall also be liable to fine.',
              },
            ],
          },
        ],
      },
      {
        law: 'bns',
        section: '86',
        blocks: [
          {
            label: '(a)',
            parts: [
              { text: 'For the purposes of ', mark: 'added' },
              { text: 'section 85', mark: 'added' },
              {
                text: ', “cruelty” means— (a) any wilful conduct which is of such a nature as is likely to drive the woman to commit suicide or to cause grave injury or danger to life, limb or health (whether mental or physical) of the woman; or',
              },
            ],
          },
          {
            label: '(b)',
            parts: [
              {
                text: 'harassment of the woman where such harassment is with a view to coercing her or any person related to her to meet any unlawful demand for any property or valuable security or is on account of failure by her or any person related to her to meet such demand.',
              },
            ],
          },
        ],
      },
    ],
    changes: [
      {
        heading: 'Offence',
        text: 'The offence is word for word the same. It is imprisonment for up to three years, and fine.',
      },
      {
        heading: 'Two sections',
        text: 'IPC 498A had the offence and an Explanation in one section. BNS 85 holds the offence. BNS 86 holds the meaning of cruelty.',
      },
      {
        heading: 'Meaning of cruelty',
        text: 'Clauses (a) and (b) read the same. Only the opening words change, from "this section" to "section 85".',
      },
    ],
    neighbours: [
      { ref: '494', why: 'Marrying again during the lifetime of a husband or wife.' },
      { ref: '498', why: 'Enticing or taking away a married woman with criminal intent.' },
      { ref: '354', why: 'Assault or criminal force to a woman with intent to outrage her modesty.' },
      { ref: '509', why: 'A word, gesture or act intended to insult the modesty of a woman.' },
    ],
    faqs: [
      {
        question: 'Which BNS section is the same as IPC 498A?',
        answer: 'BNS 85 holds the offence and punishment. BNS 86 holds the meaning of cruelty. Together they correspond to IPC 498A.',
      },
      {
        question: 'Did the punishment for cruelty by a husband or his relatives change?',
        answer: 'No. Both texts say imprisonment for up to three years, and fine.',
      },
    ],
  },
  {
    slug: 'ipc-506',
    pair: 'ipc-bns',
    oldRef: '506',
    title: 'IPC 506 is now BNS 351(2), (3): intimidation',
    description:
      'IPC 506 (punishment for criminal intimidation) is now BNS 351(2) and 351(3). The terms are the same: two years, or seven for graver threats.',
    oldQuotes: [
      {
        law: 'ipc',
        section: '506',
        blocks: [
          {
            label: 'First part',
            parts: [
              {
                text: 'Whoever commits the offence of criminal intimidation shall be punished with imprisonment of either description for a term which may extend to two years, or with fine, or with both;',
              },
            ],
          },
          {
            label: 'Second part',
            parts: [
              { text: 'If threat be to cause death or grievous hurt, etc.—and if the threat be to', mark: 'removed' },
              {
                text: ' cause death or grievous hurt, or to cause the destruction of any property by fire, or to cause an offence punishable with death or imprisonment for life, or with imprisonment for a term which may extend to seven years, or to impute unchastity to a woman, shall be punished with imprisonment of either description for a term which may extend to seven years, or with fine, or with both.',
              },
            ],
          },
        ],
      },
    ],
    newQuotes: [
      {
        law: 'bns',
        section: '351',
        blocks: [
          {
            label: '(2)',
            parts: [
              {
                text: 'Whoever commits the offence of criminal intimidation shall be punished with imprisonment of either description for a term which may extend to two years, or with fine, or with both.',
              },
            ],
          },
          {
            label: '(3)',
            parts: [
              { text: 'Whoever commits the offence of criminal intimidation by threatening to', mark: 'added' },
              {
                text: ' cause death or grievous hurt, or to cause the destruction of any property by fire, or to cause an offence punishable with death or imprisonment for life, or with imprisonment for a term which may extend to seven years, or to impute unchastity to a woman, shall be punished with imprisonment of either description for a term which may extend to seven years, or with fine, or with both.',
              },
            ],
          },
        ],
        notQuoted:
          'Sub-section (1) of BNS 351 defines criminal intimidation, with an Explanation and an illustration. Sub-section (4), on anonymous threats, is not quoted.',
      },
    ],
    changes: [
      {
        heading: 'Punishment',
        text: 'Both terms are the same. The plain offence carries up to two years. A threat of death, grievous hurt or the other listed harms carries up to seven years. Fine or both is allowed in each case.',
      },
      {
        heading: 'Wording',
        text: 'The second rule opens differently. The old law reads "and if the threat be to". The new law reads "Whoever commits the offence of criminal intimidation by threatening to". The rest is the same.',
      },
      {
        heading: 'Two sub-sections',
        text: 'IPC 506 had two paragraphs in one section. BNS 351(2) and 351(3) hold them as separate sub-sections.',
      },
    ],
    neighbours: [
      { ref: '503', why: 'Defines criminal intimidation.' },
      { ref: '507', why: 'Criminal intimidation by an anonymous communication.' },
      { ref: '504', why: 'Intentional insult with intent to provoke a breach of the peace.' },
      { ref: '509', why: 'A word, gesture or act intended to insult the modesty of a woman.' },
    ],
    faqs: [
      {
        question: 'What is the punishment for criminal intimidation under the BNS?',
        answer: 'Up to two years, or fine, or both under BNS 351(2). Up to seven years, or fine, or both under 351(3) for the listed threats.',
      },
      {
        question: 'Does the old law apply to an intimidation case from before 1 July 2024?',
        answer: 'Yes. BNS section 358(3) says anything done under the old Code is deemed done under the matching provisions, and 358(2) saves earlier offences.',
      },
    ],
  },
];
