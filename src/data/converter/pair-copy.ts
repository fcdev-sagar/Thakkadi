import type { PairId } from '@/lib/converter/config';

export interface PairCopy {
  /** Page title without the site name; 47 characters or fewer. */
  readonly title: string;
  readonly h1: string;
  /** Meta description, under 155 characters. */
  readonly description: string;
  readonly lead: string;
  readonly examples: readonly string[];
  /** Which cases still run under the old law. */
  readonly transition: string;
  /** Plain statements about gaps and special cases, each checked against the source tables. */
  readonly cautions: readonly string[];
  readonly faqs: readonly { readonly question: string; readonly answer: string }[];
}

export const PAIR_COPY: Readonly<Record<PairId, PairCopy>> = {
  'ipc-bns': {
    title: 'IPC to BNS Converter and Full Table',
    h1: 'IPC to BNS converter',
    description: 'Find the BNS section for any IPC section, and the IPC section for any BNS section. Full two-way table with sub-sections, checked against official tables.',
    lead: 'Type an IPC or a BNS section number. You see what it corresponds to in the other law. The full table is below, and you can download it as a PDF.',
    examples: ['420', '302', '498A', '376', '124A', '34'],
    transition: 'An offence or case from before that date can still run under the Indian Penal Code, 1860.',
    cautions: [
      'IPC 124A (sedition) was deleted. BNS 152 is a new section on acts that endanger the sovereignty of India. The official table does not link the two, so this page does not either.',
      'The official table has no row for IPC 142, 232, 247, 249 and 55A. The BPR&D table matches them to BNS 189(2), BNS 178 and the Explanation to BNS 5. They are marked in the table.',
      'BNS 106(2) is not in force. The Bharatiya Nyaya Sanhita began on 1 July 2024 without it.',
      'Several IPC sections match more than one BNS section, and the other way round. The table lists every match, down to sub-sections such as BNS 318(4) and 351(2).',
    ],
    faqs: [
      {
        question: 'What is the BNS section for IPC 420?',
        answer: 'IPC 420 corresponds to BNS 318(4). Sub-section (4) of BNS 318 carries the old words of section 420 and the same seven-year limit.',
      },
      {
        question: 'Does BNS 152 replace IPC 124A?',
        answer: 'No. IPC 124A (sedition) was deleted. BNS 152 is a new section. The official table lists it as new and does not link it to 124A.',
      },
      {
        question: 'Which law applies to an offence committed before 1 July 2024?',
        answer: 'BNS section 358 repeals the IPC but saves offences committed against it. A pre-July 2024 offence is still tried under the IPC section.',
      },
      {
        question: 'Are these tables official?',
        answer: 'They come from the National Crime Records Bureau Sankalan tables and the Gazette texts. The government calls its tables "for reference only". Thakkadi says "corresponds to" for that reason.',
      },
    ],
  },
  'crpc-bnss': {
    title: 'CrPC to BNSS Converter and Full Table',
    h1: 'CrPC to BNSS converter',
    description: 'Find the BNSS section for any CrPC section, and the CrPC section for any BNSS section. Full two-way table with sub-sections, checked against official tables.',
    lead: 'Type a CrPC or a BNSS section number. You see what it corresponds to in the other law. The full table is below, and you can download it as a PDF.',
    examples: ['154', '438', '41A', '125', '482', '156(3)'],
    transition: 'A case or investigation pending just before that date continues under the Code of Criminal Procedure, 1973. An FIR registered on or after 1 July 2024 is investigated under the BNSS, even for an older offence.',
    cautions: [
      'BNSS sections 105, 107, 336 and 356 are new. The official table leaves the CrPC column empty for them and does not call them new.',
      'Some CrPC sections were deleted with no matching section. The table marks each one.',
      'The CrPC has no section that matches a few BNSS sub-sections, for example BNSS 35(7). The table lists them as new sub-sections.',
    ],
    faqs: [
      {
        question: 'What is the BNSS section for CrPC 438?',
        answer: 'CrPC 438 corresponds to BNSS 482. The table marks the row as changed. The page for CrPC 438 quotes both texts.',
      },
      {
        question: 'What is the BNSS section for CrPC 154 (FIR)?',
        answer: 'CrPC 154 corresponds to BNSS 173. The table also lists sub-sections 173(1)(ii) and 173(3) as changed.',
      },
      {
        question: 'Do pending cases continue under the CrPC?',
        answer: 'BNSS section 531(2)(a) says an appeal, trial, inquiry or investigation pending just before 1 July 2024 continues under the old Code.',
      },
      {
        question: 'Are these tables official?',
        answer: 'They come from the National Crime Records Bureau Sankalan tables and the Gazette texts. The government calls its tables "for reference only". Thakkadi says "corresponds to" for that reason.',
      },
    ],
  },
  'iea-bsa': {
    title: 'Evidence Act to BSA Converter and Table',
    h1: 'Indian Evidence Act to BSA converter',
    description: 'Find the BSA section for any Indian Evidence Act section, and back. Full two-way table with sub-sections, checked against official tables.',
    lead: 'Type an Evidence Act or a BSA section number. You see what it corresponds to in the other law. The full table is below, and you can download it as a PDF.',
    examples: ['65B', '45', '27', '3', '114', '165'],
    transition: 'A proceeding pending just before that date is still dealt with under the Indian Evidence Act, 1872. The date of the offence or dispute alone does not decide this.',
    cautions: [
      'IEA 65B (electronic records) corresponds to BSA 63. The official table lists sub-clauses 65B(3)(a) to (d) and 65B(5)(b) as deleted.',
      'BSA 2(2) is new. The BPR&D table and the Gazette show it. The official NCRB table does not list it, so it is added here and marked.',
      'The table lists some Evidence Act sections as deleted. Each one is marked.',
      'IEA section 2 was repealed before the BSA. It has no row in the official table.',
    ],
    faqs: [
      {
        question: 'What is the BSA section for IEA 65B?',
        answer: 'IEA 65B corresponds to BSA 63. The table marks it as changed. The page for IEA 65B quotes both texts.',
      },
      {
        question: 'Do old evidence cases continue under the Indian Evidence Act?',
        answer: 'BSA section 170(2) says a proceeding pending just before 1 July 2024 is dealt with under the Indian Evidence Act, 1872, as it stood before then.',
      },
      {
        question: 'Are these tables official?',
        answer: 'They come from the National Crime Records Bureau Sankalan tables and the Gazette texts. The government calls its tables "for reference only". Thakkadi says "corresponds to" for that reason.',
      },
    ],
  },
};
