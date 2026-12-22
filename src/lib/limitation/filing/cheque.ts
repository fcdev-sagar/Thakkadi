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
    endFrom: (s) => addDays(addMonths(s, validityMonths), -1),
    basis: 'Section 138 proviso (a), Negotiable Instruments Act, 1881; RBI circular of 4 November 2011',
    sectionFour: false,
    notes: [
      { text: 'The Act says six months or the validity of the cheque, whichever is earlier. Cheques dated on or after 1 April 2012 are valid for three months.' },
      { text: 'The date shown is the last day to be safe. Check the date your bank presented the cheque against it.' },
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
    notes: [{ text: 'This counts from the day you got the bank\'s information. The date of the return memo is used. If you got the memo later, count from that later day.' }],
  });

  const received = input.noticeReceivedDate ? parse(input.noticeReceivedDate) : parse(notice.lastDate as string);
  if (isBefore(received, memoDate)) throw new Error('The notice cannot be received before the bank memo.');
  const assumeNote = receivedEntered
    ? undefined
    : { text: 'You did not enter the day the other side received your notice. This date assumes it was received on the last day for sending the notice, which is the latest it can be. Enter the real date for the exact dates.' };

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
    assumed: !receivedEntered,
    notes: [
      ...(assumeNote ? [assumeNote] : []),
      { text: 'A complaint filed before these 15 days end is not maintainable. This comes from a Supreme Court ruling we have not read in full.', evidence: 'secondary' as const },
    ],
  });

  const complaint = buildDeadline({
    id: 'cheque-complaint',
    title: 'File the complaint',
    what: 'File the written complaint in court within one month after the 15 days end.',
    period: '1 month',
    startEvent: 'the 15 days to pay end and the cause of action arises',
    start: parse(payment.lastDate as string),
    endFrom: (s) => addMonths(s, 1),
    basis: 'Section 142(1)(b), Negotiable Instruments Act, 1881',
    covid: true,
    assumed: !receivedEntered,
    notes: [
      ...(assumeNote ? [assumeNote] : []),
      { text: 'A court may take a late complaint if you show sufficient cause for the delay (proviso to section 142(1)(b), from 6 February 2003).' },
      { text: 'One month means a calendar month, and the day the cause arises is left out. That comes from a Supreme Court ruling we have not read in full. The month is counted here from the last day of the 15 days, so the date shown is the earlier, safer one.', evidence: 'secondary' },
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
