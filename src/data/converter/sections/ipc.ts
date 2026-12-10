import type { SectionContent } from '@/lib/converter/section-types';

export const IPC_SECTIONS: readonly SectionContent[] = [
  {
    slug: 'ipc-420',
    pair: 'ipc-bns',
    oldRef: '420',
    title: 'IPC 420 in BNS: cheating is now section 318(4)',
    description:
      'IPC 420 (cheating and dishonestly inducing delivery of property) is now BNS 318(4). Same words, same seven-year limit. Both texts quoted.',
    oldQuotes: [
      {
        law: 'ipc',
        section: '420',
        blocks: [
          {
            parts: [
              {
                text: 'Whoever cheats and thereby dishonestly induces the person deceived to deliver any property to any person, or to make, alter or destroy the whole or any part of a valuable security, or anything which is signed or sealed, and which is capable of being converted into a valuable security, shall be punished with imprisonment of either description for a term which may extend to seven years, and shall also be liable to fine.',
              },
            ],
          },
        ],
      },
    ],
    newQuotes: [
      {
        law: 'bns',
        section: '318',
        blocks: [
          {
            label: '(4)',
            parts: [
              {
                text: 'Whoever cheats and thereby dishonestly induces the person deceived to deliver any property to any person, or to make, alter or destroy the whole or any part of a valuable security, or anything which is signed or sealed, and which is capable of being converted into a valuable security, shall be punished with imprisonment of either description for a term which may extend to seven years, and shall also be liable to fine.',
              },
            ],
          },
        ],
        notQuoted: 'Sub-sections (1) to (3) of BNS 318 are not quoted. Sub-section (1) defines cheating and carries nine illustrations.',
      },
    ],
    changes: [
      {
        heading: 'Wording',
        text: 'The two texts are word for word the same. Nothing was added and nothing was dropped.',
      },
      {
        heading: 'Punishment',
        text: 'The punishment is the same. It is imprisonment of either description for up to seven years, and fine.',
      },
      {
        heading: 'Where it sits',
        text: 'IPC 420 was a section of its own. BNS 318(4) is the fourth sub-section of the section on cheating. Sub-section (1) defines cheating. Sub-sections (2) and (3) carry the lower punishments.',
      },
    ],
    neighbours: [
      { ref: '415', why: 'Defines cheating. The official table marks it as changed.' },
      { ref: '417', why: 'The basic punishment for cheating.' },
      { ref: '418', why: 'Cheating by a person bound to protect the interest of the victim.' },
      { ref: '419', why: 'Punishment for cheating by pretending to be someone else.' },
      { ref: '406', why: 'Punishment for criminal breach of trust, often charged together with cheating.' },
    ],
    faqs: [
      {
        question: 'What is the punishment under BNS 318(4)?',
        answer: 'Imprisonment of either description for up to seven years, and fine. The words are the same as in IPC 420.',
      },
      {
        question: 'Is IPC 420 still used for old cases?',
        answer: 'BNS section 358 repeals the IPC but saves offences committed before the BNS began. So IPC 420 still governs an offence committed before 1 July 2024.',
      },
    ],
  },
  {
    slug: 'ipc-34',
    pair: 'ipc-bns',
    oldRef: '34',
    title: 'IPC 34 in BNS: common intention is section 3(5)',
    description:
      'IPC 34 (acts done by several persons in furtherance of common intention) corresponds to BNS 3(5). The words are identical. Both texts quoted.',
    oldQuotes: [
      {
        law: 'ipc',
        section: '34',
        blocks: [
          {
            parts: [
              {
                text: 'When a criminal act is done by several persons in furtherance of the common intention of all, each of such persons is liable for that act in the same manner as if it were done by him alone.',
              },
            ],
          },
        ],
      },
    ],
    newQuotes: [
      {
        law: 'bns',
        section: '3',
        blocks: [
          {
            label: '(5)',
            parts: [
              {
                text: 'When a criminal act is done by several persons in furtherance of the common intention of all, each of such persons is liable for that act in the same manner as if it were done by him alone.',
              },
            ],
          },
        ],
        notQuoted:
          'The other sub-sections of BNS 3 are not quoted. They carry rules on general exceptions, possession, illegal omissions, joint acts and cooperation, with illustrations.',
      },
    ],
    changes: [
      {
        heading: 'Wording',
        text: 'The old and new texts are identical, so no words are marked.',
      },
      {
        heading: 'Effect',
        text: 'Each person who acts in furtherance of the common intention of all is liable for the act as if he alone had done it.',
      },
      {
        heading: 'Where it sits',
        text: 'IPC 34 was a section of its own. BNS 3(5) is the fifth sub-section of section 3. Sections 3(4) and 3(6) sit on either side of it.',
      },
    ],
    neighbours: [
      { ref: '32', why: 'Says that words referring to acts include illegal omissions.' },
      { ref: '33', why: 'Explains the words act and omission.' },
      { ref: '35', why: 'Covers a criminal act done by several persons with a criminal knowledge or intention.' },
      { ref: '37', why: 'Covers cooperation by doing one of several acts that make up an offence.' },
      { ref: '38', why: 'Says persons concerned in a criminal act may be guilty of different offences.' },
    ],
    faqs: [
      {
        question: 'Where is the common intention rule in the BNS?',
        answer: 'It is sub-section (5) of BNS section 3. The words are the same as in IPC 34.',
      },
      {
        question: 'Does IPC 34 itself carry a punishment?',
        answer: 'No. Neither text states a punishment. Each says the persons are liable in the same manner as if the act were done by one person alone.',
      },
    ],
  },
  {
    slug: 'ipc-120b',
    pair: 'ipc-bns',
    oldRef: '120B',
    title: 'IPC 120B in BNS: conspiracy is section 61(2)',
    description:
      'IPC 120B (punishment of criminal conspiracy) corresponds to BNS 61(2). The punishments are the same. Both texts quoted word for word.',
    oldQuotes: [
      {
        law: 'ipc',
        section: '120B',
        blocks: [
          {
            label: '(1)',
            parts: [
              {
                text: 'Whoever is a party to a criminal conspiracy to commit an offence punishable with death, imprisonment for life or rigorous imprisonment for a term of two years or upwards, shall, where no express provision is made in this ',
              },
              { text: 'Code', mark: 'removed' },
              { text: ' for the punishment of such a conspiracy, be punished in the same manner as if he had abetted such offence.' },
            ],
          },
          {
            label: '(2)',
            parts: [
              {
                text: 'Whoever is a party to a criminal conspiracy other than a criminal conspiracy to commit an offence punishable as aforesaid shall be punished with imprisonment of either description for a term not exceeding six months, or with fine or with both.',
              },
            ],
          },
        ],
      },
    ],
    newQuotes: [
      {
        law: 'bns',
        section: '61',
        blocks: [
          {
            label: '(2)',
            parts: [
              { text: 'Whoever is a party to a criminal conspiracy' },
              { text: ',–– (a)', mark: 'added' },
              {
                text: ' to commit an offence punishable with death, imprisonment for life or rigorous imprisonment for a term of two years or upwards, shall, where no express provision is made in this ',
              },
              { text: 'Sanhita', mark: 'added' },
              { text: ' for the punishment of such a conspiracy, be punished in the same manner as if he had abetted such offence' },
              { text: '; (b)', mark: 'added' },
              {
                text: ' other than a criminal conspiracy to commit an offence punishable as aforesaid shall be punished with imprisonment of either description for a term not exceeding six months, or with fine or with both.',
              },
            ],
          },
        ],
        notQuoted: 'Sub-section (1) of BNS 61 is not quoted. It defines criminal conspiracy and carries a proviso and an explanation.',
      },
    ],
    changes: [
      {
        heading: 'Wording',
        text: 'Only the name of the law changes, from "this Code" to "this Sanhita". The rest of the words are the same.',
      },
      {
        heading: 'Layout',
        text: 'The old law has two sub-sections. The new law puts both rules into one sub-section, as paragraphs (a) and (b).',
      },
      {
        heading: 'Punishment',
        text: 'Both laws punish a conspiracy to commit a serious offence as abetment of it. Other conspiracies get up to six months, or fine, or both.',
      },
      {
        heading: 'Where it sits',
        text: 'IPC 120A defines criminal conspiracy. BNS 61(1) now holds that definition, and BNS 61(2) holds the punishment.',
      },
    ],
    neighbours: [
      { ref: '120A', why: 'Defines criminal conspiracy.' },
      { ref: '116', why: 'Abetment of an offence punishable with imprisonment, when the offence is not committed.' },
      { ref: '117', why: 'Abetting an offence by the public or by more than ten persons. The official table marks it as changed.' },
      { ref: '120', why: 'Concealing a design to commit an offence punishable with imprisonment.' },
      { ref: '121A', why: 'Conspiracy to commit offences punishable by IPC section 121.' },
    ],
    faqs: [
      {
        question: 'What is the punishment for criminal conspiracy under BNS 61(2)?',
        answer:
          'For a serious offence, the same as abetment of it. Serious means punishable with death, life or rigorous imprisonment of two years or more. Otherwise up to six months, or fine, or both.',
      },
      {
        question: 'Is the criminal conspiracy rule the same in the BNS?',
        answer: 'Yes. The two texts differ only in the name of the law and in splitting the rule into paragraphs (a) and (b).',
      },
    ],
  },
  {
    slug: 'ipc-302',
    pair: 'ipc-bns',
    oldRef: '302',
    title: 'IPC 302 in BNS: murder is now section 103',
    description:
      'IPC 302 (punishment for murder) corresponds to BNS 103(1). BNS 103 adds a new sub-section (2) on group murder. Both texts quoted.',
    oldQuotes: [
      {
        law: 'ipc',
        section: '302',
        blocks: [
          {
            parts: [
              { text: 'Whoever commits murder shall be punished with death or imprisonment for life, and shall also be liable to fine.' },
            ],
          },
        ],
      },
    ],
    newQuotes: [
      {
        law: 'bns',
        section: '103',
        blocks: [
          {
            label: '(1)',
            parts: [
              { text: 'Whoever commits murder shall be punished with death or imprisonment for life, and shall also be liable to fine.' },
            ],
          },
          {
            label: '(2)',
            parts: [
              {
                text: 'When a group of five or more persons acting in concert commits murder on the ground of race, caste or community, sex, place of birth, language, personal belief or any other similar ground each member of such group shall be punished with death or with imprisonment for life, and shall also be liable to fine.',
                mark: 'added',
              },
            ],
          },
        ],
      },
    ],
    changes: [
      {
        heading: 'Wording',
        text: 'BNS 103(1) is word for word the same as IPC 302. The official table still marks this row as changed.',
      },
      {
        heading: 'New sub-section',
        text: 'BNS 103(2) has no match in IPC 302. It covers a group of five or more persons acting in concert.',
      },
      {
        heading: 'Punishment',
        text: 'Both sub-sections give death or imprisonment for life, and fine. Sub-section (2) applies to each member of the group.',
      },
    ],
    neighbours: [
      { ref: '299', why: 'Defines culpable homicide.' },
      { ref: '300', why: 'Defines murder.' },
      { ref: '303', why: 'Punishment for murder by a person already under a life sentence. The official table marks it as changed.' },
      { ref: '304', why: 'Punishment for culpable homicide not amounting to murder.' },
      { ref: '307', why: 'Punishment for attempt to murder.' },
    ],
    faqs: [
      {
        question: 'What is the punishment for murder under BNS 103?',
        answer: 'Death or imprisonment for life, and fine. That is the same as IPC 302.',
      },
      {
        question: 'What is new in BNS 103 compared with IPC 302?',
        answer:
          'Sub-section (2). It punishes each member of a group of five or more. The group must kill on a ground such as race, caste, language or personal belief.',
      },
      {
        question: 'Which section applies to a murder committed in 2023?',
        answer: 'BNS section 358(2) saves offences committed against the repealed IPC. So IPC 302 still governs a murder before 1 July 2024.',
      },
    ],
  },
  {
    slug: 'ipc-304b',
    pair: 'ipc-bns',
    oldRef: '304B',
    title: 'IPC 304B in BNS: dowry death is now section 80',
    description:
      'IPC 304B (dowry death) corresponds to BNS 80. The offence and the punishment of seven years to life read the same. Both texts quoted.',
    oldQuotes: [
      {
        law: 'ipc',
        section: '304B',
        blocks: [
          {
            label: '(1)',
            parts: [
              {
                text: 'Where the death of a woman is caused by any burns or bodily injury or occurs otherwise than under normal circumstances within seven years of her marriage and it is shown that soon before her death she was subjected to cruelty or harassment by her husband or any relative of her husband for, or in connection with, any demand for dowry, such death shall be called “dowry death”, and such husband or relative shall be deemed to have caused her death.',
              },
            ],
          },
          {
            label: 'Explanation',
            parts: [
              { text: 'For the purposes of this sub-section, “dowry” shall have the same meaning as in section 2 of the Dowry Prohibition Act, 1961' },
              { text: ' (28 of 1961)', mark: 'removed' },
              { text: '.' },
            ],
          },
          {
            label: '(2)',
            parts: [
              {
                text: 'Whoever commits dowry death shall be punished with imprisonment for a term which shall not be less than seven years but which may extend to imprisonment for life.',
              },
            ],
          },
        ],
      },
    ],
    newQuotes: [
      {
        law: 'bns',
        section: '80',
        blocks: [
          {
            label: '(1)',
            parts: [
              {
                text: 'Where the death of a woman is caused by any burns or bodily injury or occurs otherwise than under normal circumstances within seven years of her marriage and it is shown that soon before her death she was subjected to cruelty or harassment by her husband or any relative of her husband for, or in connection with, any demand for dowry, such death shall be called “dowry death”, and such husband or relative shall be deemed to have caused her death.',
              },
            ],
          },
          {
            label: 'Explanation',
            parts: [
              { text: 'For the purposes of this sub-section, “dowry” shall have the same meaning as in section 2 of the Dowry Prohibition Act, 1961.' },
            ],
          },
          {
            label: '(2)',
            parts: [
              {
                text: 'Whoever commits dowry death shall be punished with imprisonment for a term which shall not be less than seven years but which may extend to imprisonment for life.',
              },
            ],
          },
        ],
      },
    ],
    changes: [
      {
        heading: 'Wording',
        text: 'Sub-sections (1) and (2) are word for word the same in both laws.',
      },
      {
        heading: 'Explanation',
        text: 'The old explanation adds "(28 of 1961)" after the Dowry Prohibition Act, 1961. The new explanation leaves it out.',
      },
      {
        heading: 'Punishment',
        text: 'The punishment is the same. It is imprisonment for not less than seven years, which may extend to imprisonment for life.',
      },
      {
        heading: 'Where it sits',
        text: 'IPC 304B is numbered 304B. The new law numbers the same provision BNS 80, in a different part of the Sanhita.',
      },
    ],
    neighbours: [
      { ref: '302', why: 'Punishment for murder.' },
      { ref: '304', why: 'Punishment for culpable homicide not amounting to murder.' },
      { ref: '304A', why: 'Causing death by negligence.' },
      { ref: '305', why: 'Abetment of suicide of a child or insane person.' },
      { ref: '306', why: 'Abetment of suicide.' },
    ],
    faqs: [
      {
        question: 'What is the minimum punishment for dowry death under BNS 80?',
        answer: 'Imprisonment for not less than seven years. It may extend to imprisonment for life.',
      },
      {
        question: 'Is the time limit after marriage still seven years?',
        answer: 'Yes. BNS 80(1) says the death must occur within seven years of her marriage, as in IPC 304B(1).',
      },
      {
        question: 'Does the official table mark BNS 80 as changed?',
        answer: 'No. The official table does not mark this row as changed, and the two quoted texts differ only in the explanation.',
      },
    ],
  },
  {
    slug: 'ipc-307',
    pair: 'ipc-bns',
    oldRef: '307',
    title: 'IPC 307 in BNS: attempted murder is section 109',
    description:
      'IPC 307 (attempt to murder) corresponds to BNS 109. Sub-section (1) is unchanged. In sub-section (2), life imprisonment is added. Texts quoted.',
    oldQuotes: [
      {
        law: 'ipc',
        section: '307',
        blocks: [
          {
            label: 'First paragraph',
            parts: [
              {
                text: 'Whoever does any act with such intention or knowledge, and under such circumstances that, if he by that act caused death, he would be guilty of murder, shall be punished with imprisonment of either description for a term which may extend to ten years, and shall also be liable to fine; and if hurt is caused to any person by such act, the offender shall be liable either to imprisonment for life, or to such punishment as is hereinbefore mentioned.',
              },
            ],
          },
          {
            label: 'Attempts by life-convicts',
            parts: [
              { text: 'When any person offending under ' },
              { text: 'this section', mark: 'removed' },
              { text: ' is under sentence of imprisonment for life, he may, if hurt is caused, be punished with death.' },
            ],
          },
        ],
        notQuoted: 'The four illustrations are not quoted.',
      },
    ],
    newQuotes: [
      {
        law: 'bns',
        section: '109',
        blocks: [
          {
            label: '(1)',
            parts: [
              {
                text: 'Whoever does any act with such intention or knowledge, and under such circumstances that, if he by that act caused death, he would be guilty of murder, shall be punished with imprisonment of either description for a term which may extend to ten years, and shall also be liable to fine; and if hurt is caused to any person by such act, the offender shall be liable either to imprisonment for life, or to such punishment as is hereinbefore mentioned.',
              },
            ],
          },
          {
            label: '(2)',
            parts: [
              { text: 'When any person offending under ' },
              { text: 'sub-section (1)', mark: 'added' },
              { text: ' is under sentence of imprisonment for life, he may, if hurt is caused, be punished with death' },
              {
                text: ' or with imprisonment for life, which shall mean the remainder of that person’s natural life',
                mark: 'added',
              },
              { text: '.' },
            ],
          },
        ],
        notQuoted: 'The four illustrations are not quoted.',
      },
    ],
    changes: [
      {
        heading: 'Main rule',
        text: 'BNS 109(1) is word for word the same as the first paragraph of IPC 307. The ten-year term, fine and life imprisonment for hurt all stay.',
      },
      {
        heading: 'Life-convicts',
        text: 'The old law allowed death for a life-convict who causes hurt. The new law allows death or imprisonment for life.',
      },
      {
        heading: 'Meaning of life',
        text: 'BNS 109(2) says that imprisonment for life shall mean the remainder of that person’s natural life.',
      },
      {
        heading: 'Where it sits',
        text: 'The old law ran the life-convict rule on under a heading. The new law numbers it as sub-section (2).',
      },
    ],
    neighbours: [
      { ref: '302', why: 'Punishment for murder.' },
      { ref: '304', why: 'Punishment for culpable homicide not amounting to murder.' },
      { ref: '308', why: 'Attempt to commit culpable homicide.' },
      { ref: '303', why: 'Punishment for murder by a person already under a life sentence.' },
      { ref: '306', why: 'Abetment of suicide.' },
    ],
    faqs: [
      {
        question: 'What is the punishment for attempt to murder under BNS 109?',
        answer: 'Up to ten years and fine. If hurt is caused, imprisonment for life or the lesser punishment.',
      },
      {
        question: 'What is new for a life-convict who attempts murder?',
        answer: 'The new law allows death or imprisonment for life if hurt is caused. The old law named only death.',
      },
      {
        question: 'Does IPC 307 still apply to an attempt made before July 2024?',
        answer: 'BNS section 358(2) saves penalties for offences committed against the repealed IPC. So IPC 307 still governs those attempts.',
      },
    ],
  },
  {
    slug: 'ipc-323',
    pair: 'ipc-bns',
    oldRef: '323',
    title: 'IPC 323 in BNS: causing hurt is section 115(2)',
    description:
      'IPC 323 (punishment for voluntarily causing hurt) corresponds to BNS 115(2). The maximum fine rises from one thousand to ten thousand rupees.',
    oldQuotes: [
      {
        law: 'ipc',
        section: '323',
        blocks: [
          {
            parts: [
              { text: 'Whoever, except in the case provided for by ' },
              { text: 'section 334,', mark: 'removed' },
              {
                text: ' voluntarily causes hurt, shall be punished with imprisonment of either description for a term which may extend to one year, or with fine which may extend to ',
              },
              { text: 'one thousand', mark: 'removed' },
              { text: ' rupees, or with both.' },
            ],
          },
        ],
      },
    ],
    newQuotes: [
      {
        law: 'bns',
        section: '115',
        blocks: [
          {
            label: '(2)',
            parts: [
              { text: 'Whoever, except in the case provided for by ' },
              { text: 'sub-section (1) of section 122', mark: 'added' },
              {
                text: ' voluntarily causes hurt, shall be punished with imprisonment of either description for a term which may extend to one year, or with fine which may extend to ',
              },
              { text: 'ten thousand', mark: 'added' },
              { text: ' rupees, or with both.' },
            ],
          },
        ],
        notQuoted: 'Sub-section (1) of BNS 115 is not quoted. It defines voluntarily causing hurt.',
      },
    ],
    changes: [
      {
        heading: 'Fine',
        text: 'The maximum fine rises from one thousand rupees to ten thousand rupees.',
      },
      {
        heading: 'Imprisonment',
        text: 'The imprisonment term is the same. It is imprisonment of either description for up to one year.',
      },
      {
        heading: 'Exception',
        text: 'The old law excepts the case provided for by section 334. The new law excepts the case in sub-section (1) of section 122.',
      },
      {
        heading: 'Where it sits',
        text: 'IPC 323 was a section of its own. BNS 115(2) sits under BNS 115(1), which defines voluntarily causing hurt.',
      },
    ],
    neighbours: [
      { ref: '319', why: 'Defines hurt.' },
      { ref: '320', why: 'Defines grievous hurt. The official table marks it as changed.' },
      { ref: '321', why: 'Defines voluntarily causing hurt. The official table marks it as changed.' },
      { ref: '325', why: 'Punishment for voluntarily causing grievous hurt.' },
      { ref: '324', why: 'Voluntarily causing hurt by dangerous weapons or means. The official table marks it as changed.' },
    ],
    faqs: [
      {
        question: 'What is the fine for causing hurt under BNS 115(2)?',
        answer: 'Up to ten thousand rupees. Under IPC 323 the limit was one thousand rupees.',
      },
      {
        question: 'Is the jail term for simple hurt different in the BNS?',
        answer: 'No. Both laws allow imprisonment of either description for up to one year, or fine, or both.',
      },
    ],
  },
];
