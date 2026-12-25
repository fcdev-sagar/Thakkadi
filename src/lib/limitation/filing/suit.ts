import { addDays, addYears, isAfter, isBefore } from 'date-fns';
import { SUIT_ARTICLES_BY_ID, UNNAMED_SUITS } from '@/data/limitation-suits';
import type { FilingNote, FilingResult } from '@/types/filing';
import { applyCovidOrder } from '../covid';
import { buildDeadline, parse, periodWords, wrongCourtNotes, wrongCourtTime } from './deadline';

type SuitInput = Extract<import('@/types/filing').FilingInput, { path: 'suit' }>;

/** A suit for one of the Schedule's articles. Time starts on the date the user enters. */
export function calculateSuit(input: SuitInput): Omit<FilingResult, 'calculatedAt' | 'notices'> {
  const unnamed = UNNAMED_SUITS.find((s) => s.id === input.articleId);
  if (unnamed) {
    return {
      input,
      heading: unnamed.label,
      deadlines: [],
      facts: [{ title: 'No single date can be given', notes: unnamed.paragraphs.map((text): FilingNote => (text.includes('secondary source only') ? { text, evidence: 'secondary' } : { text })) }],
    };
  }

  const article = SUIT_ARTICLES_BY_ID.get(input.articleId);
  if (!article) throw new Error('Choose the kind of suit.');

  const notes: FilingNote[] = article.helpInResult && article.help ? [{ text: article.help }] : [];
  const eventDate = parse(input.startDate);
  let start = eventDate;
  let startEvent = article.startEvent;

  if (input.discoveryDate) {
    const found = parse(input.discoveryDate);
    if (isBefore(found, eventDate)) throw new Error('The date you found out cannot be before the date time starts.');
    start = found;
    startEvent = 'you found out about the fraud, mistake or hidden document (section 17)';
    notes.push({ text: 'Section 17 applies where the suit rests on fraud or mistake, or the document or right was hidden by fraud. Time starts on the day you found out, or could have found out with reasonable care. Use the later date only if one of these is true.' });
  }

  const endFrom = (s: Date) => addYears(s, article.years);
  const wcFrom = input.wrongCourtFrom ? parse(input.wrongCourtFrom) : undefined;
  const wcTo = input.wrongCourtTo ? parse(input.wrongCourtTo) : undefined;
  let wrongCourt = wrongCourtTime(start, endFrom, wcFrom, wcTo);

  if (input.acknowledgmentDate) {
    const ack = parse(input.acknowledgmentDate);
    // Wrong-court days up to the acknowledgment can keep the first period alive until then.
    const { days: before } = wrongCourtTime(start, endFrom, wcFrom, wcTo && isBefore(wcTo, ack) ? wcTo : ack);
    const firstExpiry = applyCovidOrder(start, (s) => addDays(endFrom(s), before.preCovid), before.postCovid).end;

    if (isAfter(ack, start) && !isAfter(ack, firstExpiry)) {
      start = ack;
      startEvent = 'the last signed acknowledgment or part payment (sections 18 and 19)';
      // Only wrong-court days after the acknowledgment count towards the fresh period.
      wrongCourt = wrongCourtTime(start, endFrom, wcFrom, wcTo);
      notes.push({
        text: wrongCourt.days.outsideCovid > 0
          ? `Sections 18 and 19: a signed written acknowledgment or part payment made before time ran out starts a fresh period from that date, and ${wrongCourt.days.outsideCovid} wrong-court days after that acknowledgment are added under section 14.`
          : 'Sections 18 and 19: a signed written acknowledgment of the debt, or a part payment acknowledged in writing, made before time ran out starts a fresh period. Time from that date is counted in full; earlier section 14 time before the acknowledgment is not added on top.',
      });
    } else {
      notes.push({ text: 'The acknowledgment or payment you entered was made after the time ran out, or before it started. It does not start a fresh period under sections 18 and 19, so it was left out.' });
    }
  }

  notes.push(...wrongCourtNotes(wrongCourt, '. The first and the last day of that case count. This applies only if you acted in good faith and with due care'));

  notes.push({ text: 'A suit filed late is dismissed even if the other side does not raise it (section 3). The court cannot forgive delay in a suit (section 5 covers appeals and applications only).' });

  const deadline = buildDeadline({
    id: article.id,
    title: `File the suit: ${article.label}`,
    what: `Last day to file the plaint.`,
    period: periodWords(article.years),
    startEvent,
    start,
    endFrom: (s) => addDays(endFrom(s), wrongCourt.days.preCovid),
    postCovidExtraDays: wrongCourt.days.postCovid,
    basis: `${article.article.includes(' and ') ? 'Articles' : 'Article'} ${article.article}, Schedule to the Limitation Act, 1963`,
    covid: true,
    notes,
  });
  return { input, heading: article.label, deadlines: [deadline], facts: [] };
}
