import type { SectionContent } from '@/lib/converter/section-types';

export const IEA_SECTIONS: readonly SectionContent[] = [
  {
    slug: 'iea-65b',
    pair: 'iea-bsa',
    oldRef: '65B',
    title: 'IEA 65B in BSA: electronic records is now 63',
    description:
      'IEA 65B (admissibility of electronic records) corresponds to BSA 63. The new section adds communication devices and a certificate form. Texts quoted.',
    oldQuotes: [
      {
        law: 'iea',
        section: '65B',
        blocks: [
          {
            label: '(1)',
            parts: [
              { text: 'Notwithstanding anything contained in this ' },
              { text: 'Act', mark: 'removed' },
              { text: ', any information contained in an electronic record which is printed on ' },
              { text: 'a ', mark: 'removed' },
              {
                text: 'paper, stored, recorded or copied in optical or magnetic media produced by a computer (hereinafter referred to as the computer output) shall be deemed to be also a document, if the conditions mentioned in this section are satisfied in relation to the information and computer in question and shall be admissible in any proceedings, without further proof or production of the original, as evidence or any contents of the original or of any fact stated therein of which direct evidence would be admissible.',
              },
            ],
          },
          {
            label: '(2) conditions',
            parts: [
              { text: 'The conditions referred to in sub-section (1) in respect of a computer output shall be the following, namely:' },
            ],
          },
          {
            label: '(2)(a) to (d)',
            parts: [
              {
                text: '(a) the computer output containing the information was produced by the computer during the period over which the computer was used regularly to store or process information for the purposes of any ',
              },
              { text: 'activities', mark: 'removed' },
              {
                text: ' regularly carried on over that period by the person having lawful control over the use of the computer; (b) during the said period, information of the kind contained in the electronic record or of the kind from which the information so contained is derived was regularly fed into the computer in the ordinary course of the said activities; (c) throughout the material part of the said period, the computer was operating properly or, if not, then in respect of any period in which it was not operating properly or was out of operation during that part of the period, was not such as to affect the electronic record or the accuracy of its contents; and (d) the information contained in the electronic record reproduces or is derived from such information fed into the computer in the ordinary course of the said activities.',
              },
            ],
          },
          {
            label: '(3) first part',
            parts: [
              {
                text: 'Where over any period, the function of storing or processing information for the purposes of any activities regularly carried on over that period as mentioned in clause (a) of sub-section (2) was regularly performed by computers, whether- ',
              },
              { text: '(a) by a combination of computers operating over that period; or', mark: 'removed' },
            ],
          },
          {
            label: '(3) second part',
            parts: [
              {
                text: '(b) by different computers operating in succession over that period; or (c) by different combinations of computers operating in succession over that period; or (d) in any other manner involving the successive operation over that period, in whatever order, of one or more computers and one or more combinations of computers,',
                mark: 'removed',
              },
              {
                text: ' all the computers used for that purpose during that period shall be treated for the purposes of this section as constituting a single computer; and references in this section to a computer shall be construed accordingly.',
              },
            ],
          },
          {
            label: '(4)',
            parts: [
              { text: 'In any proceedings where it is desired to give a statement in evidence by virtue of this section, a certificate doing any of the following things' },
              { text: ', that is to say, -', mark: 'removed' },
              {
                text: ' (a) identifying the electronic record containing the statement and describing the manner in which it was produced; (b) giving such particulars of any device involved in the production of that electronic record as may be appropriate for the purpose of showing that the electronic record was produced by a computer; (c) dealing with any of the matters to which the conditions mentioned in sub-section (2) relate, and purporting to be signed by a person ',
              },
              { text: 'occupying a responsible official position in relation to the operation of the relevant device', mark: 'removed' },
              {
                text: ' or the management of the relevant activities (whichever is appropriate) shall be evidence of any matter stated in the certificate; and for the purposes of this subsection it shall be sufficient for a matter to be stated to the best of the knowledge and belief of the person stating it.',
              },
            ],
          },
          {
            label: '(5)',
            parts: [
              {
                text: 'For the purposes of this section, - (a) information shall be taken to be supplied to a computer if it is supplied thereto in any appropriate form and whether it is so supplied directly or (with or without human intervention) by means of any appropriate equipment; ',
              },
              {
                text: '(b) whether in the course of activities carried on by any official, information is supplied with a view to its being stored or processed for the purposes of those activities by a computer operated otherwise than in the course of those activities, that information, if duly supplied to that computer, shall be taken to be supplied to it in the course of those activities; ',
                mark: 'removed',
              },
              {
                text: '(c) a computer output shall be taken to have been produced by a computer whether it was produced by it directly or (with or without human intervention) by means of any appropriate equipment.',
              },
            ],
          },
        ],
        notQuoted: 'The Explanation at the end of the old section is not quoted. It says what "derived from other information" means. The new section has no Explanation.',
      },
    ],
    newQuotes: [
      {
        law: 'bsa',
        section: '63',
        blocks: [
          {
            label: '(1) first part',
            parts: [
              { text: 'Notwithstanding anything contained in this ' },
              { text: 'Adhiniyam', mark: 'added' },
              { text: ', any information contained in an electronic record which is printed on paper, stored, recorded or copied in optical or magnetic media ' },
              { text: 'or semiconductor memory which is ', mark: 'added' },
              { text: 'produced by a computer ' },
              { text: 'or any communication device or otherwise stored, recorded or copied in any electronic form ', mark: 'added' },
              {
                text: '(hereinafter referred to as the computer output) shall be deemed to be also a document, if the conditions mentioned in this section are satisfied in relation to the information and',
              },
            ],
          },
          {
            label: '(1) second part',
            parts: [
              {
                text: 'computer in question and shall be admissible in any proceedings, without further proof or production of the original, as evidence or any contents of the original or of any fact stated therein of which direct evidence would be admissible.',
              },
            ],
          },
          {
            label: '(2) conditions',
            parts: [
              { text: 'The conditions referred to in sub-section (1) in respect of a computer output shall be the following, namely:' },
            ],
          },
          {
            label: '(2)(a) to (d)',
            parts: [
              { text: '(a) the computer output containing the information was produced by the computer ' },
              { text: 'or communication device ', mark: 'added' },
              { text: 'during the period over which the computer ' },
              { text: 'or communication device ', mark: 'added' },
              { text: 'was used regularly to ' },
              { text: 'create, ', mark: 'added' },
              { text: 'store or process information for the purposes of any ' },
              { text: 'activity', mark: 'added' },
              { text: ' regularly carried on over that period by the person having lawful control over the use of the computer ' },
              { text: 'or communication device', mark: 'added' },
              {
                text: '; (b) during the said period, information of the kind contained in the electronic record or of the kind from which the information so contained is derived was regularly fed into the computer ',
              },
              { text: 'or communication device ', mark: 'added' },
              {
                text: 'in the ordinary course of the said activities; (c) throughout the material part of the said period, the computer ',
              },
              { text: 'or communication device ', mark: 'added' },
              {
                text: 'was operating properly or, if not, then in respect of any period in which it was not operating properly or was out of operation during that part of the period, was not such as to affect the electronic record or the accuracy of its contents; and (d) the information contained in the electronic record reproduces or is derived from such information fed into the computer ',
              },
              { text: 'or communication device ', mark: 'added' },
              { text: 'in the ordinary course of the said activities.' },
            ],
          },
          {
            label: '(3)',
            parts: [
              { text: 'Where over any period, the function of ' },
              { text: 'creating, ', mark: 'added' },
              { text: 'storing or processing information for the purposes of any ' },
              { text: 'activity', mark: 'added' },
              { text: ' regularly carried on over that period as mentioned in clause (a) of sub-section (2) was regularly performed by ' },
              { text: 'means of one or more ', mark: 'added' },
              { text: 'computers ' },
              { text: 'or communication device', mark: 'added' },
              { text: ', whether- ' },
              {
                text: '(a) in standalone mode; or (b) on a computer system; or (c) on a computer network; or (d) on a computer resource enabling information creation or providing information processing and storage; or (e) through an intermediary,',
                mark: 'added',
              },
              { text: ' all the computers ' },
              { text: 'or communication devices ', mark: 'added' },
              { text: 'used for that purpose during that period shall be treated for the purposes of this section as constituting a single computer ' },
              { text: 'or communication device', mark: 'added' },
              { text: '; and references in this section to a computer ' },
              { text: 'or communication device ', mark: 'added' },
              { text: 'shall be construed accordingly.' },
            ],
          },
          {
            label: '(4)',
            parts: [
              { text: 'In any proceeding where it is desired to give a statement in evidence by virtue of this section, a certificate doing any of the following things' },
              { text: ' shall be submitted along with the electronic record at each instance where it is being submitted for admission, namely:-', mark: 'added' },
              {
                text: ' (a) identifying the electronic record containing the statement and describing the manner in which it was produced; (b) giving such particulars of any device involved in the production of that electronic record as may be appropriate for the purpose of showing that the electronic record was produced by a computer ',
              },
              { text: 'or a communication device referred to in clauses (a) to (e) of sub-section (3)', mark: 'added' },
              { text: '; (c) dealing with any of the matters to which the conditions mentioned in sub-section (2) relate, and purporting to be signed by a person ' },
              { text: 'in charge of the computer or communication device', mark: 'added' },
              { text: ' or the management of the relevant activities (whichever is appropriate) ' },
              { text: 'and an expert ', mark: 'added' },
              {
                text: 'shall be evidence of any matter stated in the certificate; and for the purposes of this sub-section it shall be sufficient for a matter to be stated to the best of the knowledge and belief of the person stating it',
              },
              { text: ' in the certificate specified in the Schedule', mark: 'added' },
              { text: '.' },
            ],
          },
          {
            label: '(5)',
            parts: [
              { text: 'For the purposes of this section,- (a) information shall be taken to be supplied to a computer ' },
              { text: 'or communication device ', mark: 'added' },
              {
                text: 'if it is supplied thereto in any appropriate form and whether it is so supplied directly or (with or without human intervention) by means of any appropriate equipment; (b) a computer output shall be taken to have been produced by a computer ',
              },
              { text: 'or communication device ', mark: 'added' },
              {
                text: 'whether it was produced by it directly or (with or without human intervention) by means of any appropriate equipment',
              },
              { text: ' or by other electronic means as referred to in clauses (a) to (e) of sub-section (3)', mark: 'added' },
              { text: '.' },
            ],
          },
        ],
      },
    ],
    changes: [
      {
        heading: 'Devices covered',
        text: 'The new text adds "communication device" throughout. Sub-section (1) also adds "semiconductor memory" and "any electronic form". The old text speaks only of a computer.',
      },
      {
        heading: 'Certificate',
        text: 'The old sub-section (4) says a certificate signed by a responsible official is evidence of what it states. The new one says a certificate shall be submitted with the electronic record each time. It is signed by a person in charge and an expert.',
      },
      {
        heading: 'Deleted clauses',
        text: 'The government table lists old clauses (3)(a) to (d) and (5)(b) as deleted. BSA 63(3) has its own list (a) to (e). BSA 63(5) has two clauses, where the old law had three.',
      },
      {
        heading: 'The Schedule',
        text: 'BSA 63(4) points to a certificate in the Schedule. The Schedule has Part A, filled by the party, and Part B, filled by the expert. The old section has no such form.',
      },
    ],
    neighbours: [
      { ref: '65A', why: 'Special provisions as to evidence relating to an electronic record.' },
      { ref: '65', why: 'The cases in which secondary evidence relating to documents may be given.' },
      { ref: '63', why: 'What counts as secondary evidence. The official table marks it as changed.' },
      { ref: '62', why: 'What counts as primary evidence. The official table marks it as changed.' },
      { ref: '66', why: 'The rules on notice to produce a document. The official table marks it as changed.' },
    ],
    faqs: [
      {
        question: 'Does BSA 63 need a certificate with every electronic record?',
        answer:
          'BSA 63(4) says a certificate shall be submitted with the electronic record at each instance of submission. The certificate is the one specified in the Schedule.',
      },
      {
        question: 'Does BSA 63 cover communication devices as well as computers?',
        answer:
          'Yes. BSA 63(1) and (2) name "any communication device" next to the computer. IEA 65B speaks only of a computer.',
      },
      {
        question: 'Does IEA 65B still apply to proceedings pending just before 1 July 2024?',
        answer:
          'BSA section 170(2) covers a pending application, trial, inquiry, investigation, proceeding or appeal. It is dealt with under the Indian Evidence Act, 1872.',
      },
    ],
  },
];
