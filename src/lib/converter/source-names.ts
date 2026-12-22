import type { SourceLaw } from './section-types';

/** How each quoted text is named on the page and in the checks. */
export const SOURCE_LABEL: Record<SourceLaw, string> = {
  ipc: 'Indian Penal Code, 1860 (government bare act as amended to 2018, copy published by Drishti Judiciary)',
  crpc: 'Code of Criminal Procedure, 1973 (text as printed by the Ministry of Home Affairs)',
  iea: 'Indian Evidence Act, 1872 (government-hosted text)',
  bns: 'Bharatiya Nyaya Sanhita, 2023 (Gazette of India, Extraordinary, 25 December 2023)',
  bnss: 'Bharatiya Nagarik Suraksha Sanhita, 2023 (Gazette of India, Extraordinary, 25 December 2023)',
  bsa: 'Bharatiya Sakshya Adhiniyam, 2023 (Gazette of India, Extraordinary, 25 December 2023)',
};
