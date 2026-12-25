import { addDays, addMonths, isBefore, parseISO } from 'date-fns';
import type { FilingInput, FilingResult } from '@/types/filing';
import { buildDeadline, parse } from './deadline';

type ChequeInput = Extract<FilingInput, { path: 'cheque' }>;

const THREE_MONTH_RULE_FROM = parseISO('2012-04-01');

/** Section 138 and 142, Negotiable Instruments Act, 1881: from the cheque to the complaint. */
export function calculateCheque(input: ChequeInput): Omit<FilingResult, 'calculatedAt' | 'notices'> {
  const chequeDate = parse(input.chequeDate);
  const memoDate = parse(input.returnMemoDate);
  if (isBefore(memoDate, chequeDate)) throw new Error('The bank memo cannot be dated before the cheque.');
  const receivedEntered = Boolean(input.noticeReceivedDate);

  const validityMonths = isBefore(chequeDate, THREE_MONTH_RULE_FROM) ? 6 : 3;
  const presentation = buildDeadline({
    id: 'cheque-presentation',
    title: 'Present the cheque to the bank',
    what: `The cheque must reach the bank within ${validityMonths} months of its date.`,
    period: `${validityMonths} months`,
    startEvent: 'the date written on the cheque',
    start: chequeDate,
    endFrom: (s) => addMonths(s, validityMonths),
    basis: 'Section 138 proviso (a), Negotiable Instruments Act, 1881; RBI circular of 4 November 2011',
    sectionFour: false,
    notes: [
      { text: 'The Act says six months or the validity of the cheque, whichever is earlier. Cheques dated on or after 1 April 2012 are valid for three months.' },
      { text: 'The date written on the cheque is excluded when counting the calendar months (section 9, General Clauses Act, 1897; Rameshchandra Ambalal Joshi v. State of Gujarat, (2014) 11 SCC 759).' },
    ],
  });

  const notice = buildDeadline({
    id: 'cheque-notice',
    title: 'Send the written demand notice',
    what: 'Send a written notice asking for the money. It must be sent within 30 days.',
    period: '30 days',
    startEvent: 'you receive the bank\'s information that the cheque was returned',
    start: memoDate,
    endFrom: (s) => addDays(s, 30),
    basis: 'Section 138 proviso (b), Negotiable Instruments Act, 1881',
    covid: true,
    sectionFour: false,
    notes: [
      { text: 'This counts from the day you got the bank\'s information. The date of the return memo is used. If you got the memo later, count from that later day.' },
      { text: 'The notice is not a court filing, so a Sunday or holiday does not move this date. Send it on or before the date shown.' },
    ],
  });

  const received = input.noticeReceivedDate ? parse(input.noticeReceivedDate) : parse(notice.lastDate as string);
  if (isBefore(received, memoDate)) throw new Error('The notice cannot be received before the bank memo.');
  const assumeNote = receivedEntered
    ? undefined
    : { text: 'You did not enter the day the other side received your notice. This date is only an estimate. It assumes the notice was received on the last day for sending it, but it may have been received earlier or later. Do not file from this estimate: enter the real date first.' };

  const payment = buildDeadline({
    id: 'cheque-payment',
    title: 'Other side\'s 15 days to pay',
    what: 'The drawer has 15 days from receiving the notice to pay. You cannot file the complaint before these days end.',
    period: '15 days',
    startEvent: 'the drawer receives your notice',
    start: received,
    endFrom: (s) => addDays(s, 15),
    basis: 'Section 138 proviso (c), Negotiable Instruments Act, 1881',
    sectionFour: false,
    covid: true,
    covidRule: 'none',
    assumed: !receivedEntered,
    notes: [
      ...(assumeNote ? [assumeNote] : []),
      { text: 'A complaint filed before these 15 days end is not maintainable (Yogendra Pratap Singh v. Savitri Pandey, (2014) 10 SCC 713).' },
    ],
  });

  const causeDate = addDays(parse(payment.lastDate as string), 1);
  const complaint = buildDeadline({
    id: 'cheque-complaint',
    title: 'File the complaint',
    what: 'File the written complaint in court within one month of the date on which the cause of action arises.',
    period: '1 month',
    startEvent: 'the cause of action arises on the day after the 15 days to pay end',
    start: causeDate,
    endFrom: (s) => addMonths(s, 1),
    basis: 'Section 142(1)(b), Negotiable Instruments Act, 1881',
    covid: true,
    assumed: !receivedEntered,
    notes: [
      ...(assumeNote ? [assumeNote] : []),
      { text: 'A court may take a late complaint if you show sufficient cause for the delay (proviso to section 142(1)(b), from 6 February 2003).' },
      { text: 'The cause of action arises on the 16th day after notice is received (the day after the 15-day payment period expires), and that day is excluded when counting the one calendar month (Econ Antri Ltd. v. Rom Industries Ltd., (2014) 11 SCC 769).' },
    ],
  });

  return {
    input,
    heading: 'Cheque bounce timeline',
    deadlines: [presentation, notice, payment, complaint],
    facts: [
      {
        title: 'Which court hears the case',
        notes: [
          { text: 'A Metropolitan Magistrate or a Judicial Magistrate of the first class tries the case (section 142(1)(c)).' },
          { text: 'If the cheque went to your bank for collection through your account, file where your own bank branch is (section 142(2)(a)). Any branch of your bank counts as the branch where you keep the account.' },
          { text: 'If the cheque was presented some other way, file where the drawer\'s branch of the drawee bank is (section 142(2)(b)).' },
        ],
      },
    ],
  };
}
