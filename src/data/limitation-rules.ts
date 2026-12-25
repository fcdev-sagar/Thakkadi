import { LimitationRule } from '@/types/limitation';

/**
 * Limitation Rules Database
 * Version: 1.0.0
 * Last Updated: 2026-12-10
 *
 * Sources:
 * - The Limitation Act, 1963
 * - Code of Civil Procedure, 1908
 * - Code of Criminal Procedure, 1973 / Bharatiya Nagarik Suraksha Sanhita, 2023
 * - Supreme Court Rules, 2013
 * - High Court Rules (General)
 * - Family Courts Act, 1984
 * - Commercial Courts Act, 2015
 * - Consumer Protection Act, 2019
 * - Bangalore City Civil Court Act, 1979 (appeals from the City Civil Court)
 *
 * IMPORTANT: These rules are for procedural guidance only.
 * Actual limitation may vary based on specific circumstances,
 * court rules, and judicial discretion.
 */

export const LIMITATION_RULES: LimitationRule[] = [
  // ============================================
  // CIVIL CASES - Civil Judge (Junior Division)
  // ============================================
  {
    id: "civil_cjjd_appeal_dc",
    version: "1.3.0",
    caseType: "civil",
    fromCourt: "civil_judge_junior",
    action: "appeal",
    toCourt: "district_court",
    limitationDays: 30,
    copyExclusionAllowed: true,
    lawReference: "Article 116(b), Limitation Act, 1963",
    section: "First Appeal to District Court",
    confidenceLevel: "high",
    applicableJudgmentTypes: ["final"],
    stateNote:
      "In Karnataka, an appeal from a Civil Judge goes to the Court of the Senior Civil Judge, not the District Court (section 20, Karnataka Civil Courts Act, 1964). The 30 days are the same.",
    additionalNotes:
      "In most states the first appeal from a Civil Judge (Junior Division) lies to the District Court within 30 days. Art. 116(b) — appeal 'to any other court' from a decree or order.",
  },
  {
    id: "civil_cjjd_review",
    version: "1.1.0",
    caseType: "civil",
    fromCourt: "civil_judge_junior",
    action: "review",
    toCourt: "civil_judge_junior",
    limitationDays: 30,
    copyExclusionAllowed: true,
    lawReference: "Order XLVII Rule 1, CPC read with Article 124",
    section: "Review of Judgment",
    confidenceLevel: "high",
    applicableJudgmentTypes: ["final", "interim"],
    additionalNotes:
      "Review lies on grounds of discovery of new matter, mistake or error apparent on face of record.",
  },
  {
    id: "civil_cjjd_revision_hc",
    version: "1.4.0",
    caseType: "civil",
    fromCourt: "civil_judge_junior",
    action: "revision",
    toCourt: "high_court",
    limitationDays: 90,
    copyExclusionAllowed: true,
    lawReference: "Section 115, CPC read with Article 131, Limitation Act, 1963",
    section: "Revision Petition",
    confidenceLevel: "medium",
    applicableJudgmentTypes: ["final", "interim"],
    stateNote:
      "Under section 115 CPC, civil revision lies to the High Court. Some states, including Uttar Pradesh, Uttarakhand, West Bengal and Odisha, have changed this and send some revisions to the District Court. Check the rule in your state. The 90 days are the same.",
    additionalNotes:
      "Revision lies to the High Court where no appeal lies. Under the 1999 proviso to section 115(1) CPC, an interim or interlocutory order is revisable only if the order, had it been made in favour of the party applying for revision, would have finally disposed of the suit or other proceeding.",
  },
  {
    id: "civil_cjjd_execution",
    version: "1.3.0",
    caseType: "civil",
    fromCourt: "civil_judge_junior",
    action: "execution",
    toCourt: "civil_judge_junior",
    limitationDays: null,
    limitationYears: 12, // twelve calendar years, counted by date
    copyExclusionAllowed: false,
    lawReference: "Article 136, Limitation Act, 1963",
    section: "Execution of Decree",
    confidenceLevel: "high",
    applicableJudgmentTypes: ["final"],
    additionalNotes:
      "Execution can be filed within 12 years from when the decree becomes enforceable (Article 136). Exceptions: a decree granting a mandatory injunction must be executed within 3 years (Article 135, non-condonable under section 5); enforcement of a decree granting a perpetual injunction has no time limit (Proviso to Article 136).",
  },

  // ============================================
  // CIVIL CASES - City Civil Court, Bengaluru
  // ============================================
  {
    id: "civil_ccc_appeal_hc",
    version: "1.0.0",
    caseType: "civil",
    fromCourt: "city_civil_court",
    action: "appeal",
    toCourt: "high_court",
    limitationDays: 90,
    copyExclusionAllowed: true,
    lawReference: "Section 9, Bangalore City Civil Court Act, 1979 read with Article 116(a), Limitation Act, 1963",
    section: "First Appeal to High Court",
    confidenceLevel: "high",
    applicableJudgmentTypes: ["final"],
    stateNote:
      "In Bengaluru city the City Civil Court hears civil suits of any value. Its decrees are appealed to the High Court, not to the District Court. Source: Bangalore City Civil Court Act, section 9 (India Code copy).",
    additionalNotes:
      "Appeal from a decree of the City Civil Court, Bengaluru lies to the High Court of Karnataka within 90 days.",
  },
  {
    id: "civil_ccc_review",
    version: "1.0.0",
    caseType: "civil",
    fromCourt: "city_civil_court",
    action: "review",
    toCourt: "city_civil_court",
    limitationDays: 30,
    copyExclusionAllowed: true,
    lawReference: "Order XLVII Rule 1, CPC read with Article 124",
    section: "Review of Judgment",
    confidenceLevel: "high",
    applicableJudgmentTypes: ["final", "interim"],
    additionalNotes:
      "Review lies on grounds of discovery of new matter, mistake or error apparent on face of record.",
  },
  {
    id: "civil_ccc_revision_hc",
    version: "1.1.0",
    caseType: "civil",
    fromCourt: "city_civil_court",
    action: "revision",
    toCourt: "high_court",
    limitationDays: 90,
    copyExclusionAllowed: true,
    lawReference: "Section 115, CPC read with Article 131, Limitation Act, 1963",
    section: "Revision Petition",
    confidenceLevel: "medium",
    applicableJudgmentTypes: ["final", "interim"],
    additionalNotes:
      "Revision lies to the High Court where no appeal lies. Under the 1999 proviso to section 115(1) CPC, an interim or interlocutory order is revisable only if an order in the revisionist's favour would have finally disposed of the suit or other proceeding.",
  },
  {
    id: "civil_ccc_execution",
    version: "1.1.0",
    caseType: "civil",
    fromCourt: "city_civil_court",
    action: "execution",
    toCourt: "city_civil_court",
    limitationDays: null,
    limitationYears: 12, // twelve calendar years, counted by date
    copyExclusionAllowed: false,
    lawReference: "Article 136, Limitation Act, 1963",
    section: "Execution of Decree",
    confidenceLevel: "high",
    applicableJudgmentTypes: ["final"],
    additionalNotes:
      "Execution can be filed within 12 years from when the decree becomes enforceable (Article 136). Exceptions: a decree granting a mandatory injunction must be executed within 3 years (Article 135, non-condonable under section 5); enforcement of a decree granting a perpetual injunction has no time limit (Proviso to Article 136).",
  },

  // ============================================
  // CIVIL CASES - Civil Judge (Senior Division)
  // ============================================
  {
    id: "civil_cjsd_appeal_dc",
    version: "1.3.0",
    caseType: "civil",
    fromCourt: "civil_judge_senior",
    action: "appeal",
    toCourt: "district_court",
    limitationDays: 30,
    copyExclusionAllowed: true,
    lawReference: "Article 116(b), Limitation Act, 1963",
    section: "First Appeal to District Court",
    confidenceLevel: "high",
    applicableJudgmentTypes: ["final"],
    stateNote:
      "In Karnataka, since 19 June 2024 (Karnataka Act 33 of 2024), every appeal from a Senior Civil Judge goes to the District Court within 30 days, whatever the amount. Source: the Karnataka Bill and press reports of the Act.",
    alternativeGroup: "civil_cjsd_appeal",
    additionalNotes:
      "In states that set a money threshold, appeals in suits below it lie to the District Court within 30 days. Check your state's rule.",
  },
  {
    id: "civil_cjsd_appeal_hc",
    version: "1.3.0",
    caseType: "civil",
    fromCourt: "civil_judge_senior",
    action: "appeal",
    toCourt: "high_court",
    limitationDays: 90,
    copyExclusionAllowed: true,
    lawReference: "Article 116(a), Limitation Act, 1963",
    section: "First Appeal to High Court",
    confidenceLevel: "high",
    applicableJudgmentTypes: ["final"],
    stateNote:
      "In Karnataka, since 19 June 2024 (Karnataka Act 33 of 2024), appeals from a Senior Civil Judge no longer go to the High Court. They go to the District Court within 30 days. The 90 days here apply only where the appeal does lie to a High Court. Source: the Karnataka Bill and press reports of the Act.",
    alternativeGroup: "civil_cjsd_appeal",
    additionalNotes:
      "For suits above the pecuniary threshold, appeal lies to High Court within 90 days. Threshold varies by state. Check your state's pecuniary jurisdiction rules.",
  },
  {
    id: "civil_cjsd_review",
    version: "1.1.0",
    caseType: "civil",
    fromCourt: "civil_judge_senior",
    action: "review",
    toCourt: "civil_judge_senior",
    limitationDays: 30,
    copyExclusionAllowed: true,
    lawReference: "Order XLVII Rule 1, CPC read with Article 124",
    section: "Review of Judgment",
    confidenceLevel: "high",
    applicableJudgmentTypes: ["final", "interim"],
    additionalNotes:
      "Review lies on grounds of discovery of new matter, mistake or error apparent on face of record.",
  },
  {
    id: "civil_cjsd_revision_hc",
    version: "1.2.0",
    caseType: "civil",
    fromCourt: "civil_judge_senior",
    action: "revision",
    toCourt: "high_court",
    limitationDays: 90,
    copyExclusionAllowed: true,
    lawReference: "Section 115, CPC read with Article 131, Limitation Act, 1963",
    section: "Revision Petition",
    confidenceLevel: "medium",
    applicableJudgmentTypes: ["final", "interim"],
    stateNote:
      "Under section 115 CPC, civil revision lies to the High Court. Some states, including Uttar Pradesh, Uttarakhand, West Bengal and Odisha, have changed this and send some revisions to the District Court. Check the rule in your state. The 90 days are the same.",
    additionalNotes:
      "Revision lies to the High Court where no appeal lies. Under the 1999 proviso to section 115(1) CPC, an interim or interlocutory order is revisable only if an order in the revisionist's favour would have finally disposed of the suit or other proceeding.",
  },
  {
    id: "civil_cjsd_execution",
    version: "1.3.0",
    caseType: "civil",
    fromCourt: "civil_judge_senior",
    action: "execution",
    toCourt: "civil_judge_senior",
    limitationDays: null,
    limitationYears: 12, // twelve calendar years, counted by date
    copyExclusionAllowed: false,
    lawReference: "Article 136, Limitation Act, 1963",
    section: "Execution of Decree",
    confidenceLevel: "high",
    applicableJudgmentTypes: ["final"],
    additionalNotes:
      "Execution can be filed within 12 years from when the decree becomes enforceable (Article 136). Exceptions: a decree granting a mandatory injunction must be executed within 3 years (Article 135, non-condonable under section 5); enforcement of a decree granting a perpetual injunction has no time limit (Proviso to Article 136).",
  },

  // ============================================
  // CIVIL CASES - District Court
  // ============================================
  {
    id: "civil_dc_appeal_hc",
    version: "1.0.0",
    caseType: "civil",
    fromCourt: "district_court",
    action: "appeal",
    toCourt: "high_court",
    limitationDays: 90,
    copyExclusionAllowed: true,
    lawReference: "Article 116, Limitation Act, 1963",
    section: "First Appeals under CPC",
    confidenceLevel: "high",
    applicableJudgmentTypes: ["final"],
    additionalNotes:
      "First appeal lies to High Court from decree of District Court in civil suits.",
  },
  {
    id: "civil_dc_review",
    version: "1.0.0",
    caseType: "civil",
    fromCourt: "district_court",
    action: "review",
    toCourt: "district_court",
    limitationDays: 30,
    copyExclusionAllowed: true,
    lawReference: "Order XLVII Rule 1, CPC read with Article 124",
    section: "Review of Judgment",
    confidenceLevel: "high",
    applicableJudgmentTypes: ["final", "interim"],
    additionalNotes:
      "Review lies on grounds of discovery of new matter, mistake or error apparent on face of record.",
  },
  {
    id: "civil_dc_revision_hc",
    version: "1.1.0",
    caseType: "civil",
    fromCourt: "district_court",
    action: "revision",
    toCourt: "high_court",
    limitationDays: 90,
    copyExclusionAllowed: true,
    lawReference: "Section 115, CPC read with Article 131, Limitation Act, 1963",
    section: "Revision Petition",
    confidenceLevel: "medium",
    applicableJudgmentTypes: ["final", "interim"],
    additionalNotes:
      "Revision lies to the High Court where no appeal lies. Under the 1999 proviso to section 115(1) CPC, an interim or interlocutory order is revisable only if an order in the revisionist's favour would have finally disposed of the suit or other proceeding.",
  },
  {
    id: "civil_dc_execution",
    version: "1.2.0",
    caseType: "civil",
    fromCourt: "district_court",
    action: "execution",
    toCourt: "district_court",
    limitationDays: null,
    limitationYears: 12, // twelve calendar years, counted by date
    copyExclusionAllowed: false,
    lawReference: "Article 136, Limitation Act, 1963",
    section: "Execution of Decree",
    confidenceLevel: "high",
    applicableJudgmentTypes: ["final"],
    additionalNotes:
      "Execution can be filed within 12 years from when the decree becomes enforceable (Article 136). Exceptions: a decree granting a mandatory injunction must be executed within 3 years (Article 135, non-condonable under section 5); enforcement of a decree granting a perpetual injunction has no time limit (Proviso to Article 136).",
  },

  // ============================================
  // CIVIL CASES - High Court (Original Side)
  // ============================================
  {
    id: "civil_hc_appeal_sc",
    version: "1.2.0",
    caseType: "civil",
    fromCourt: "high_court",
    action: "appeal",
    toCourt: "supreme_court",
    limitationDays: 60,
    countedFrom: "the date the High Court grants the certificate of fitness, not the date of judgment.",
    startsFromCertificate: true,
    copyExclusionAllowed: true,
    lawReference: "Article 133, Constitution; Supreme Court Rules, 2013, Order XIX Rule 2",
    section: "Appeal to Supreme Court",
    confidenceLevel: "high",
    applicableJudgmentTypes: ["final"],
    additionalNotes:
      "Civil appeal requires a certificate from the High Court. The 60 days run from the grant of the certificate; time taken to get a copy of the certificate is excluded. Article 116 of the Limitation Act does not cover appeals to the Supreme Court.",
  },
  {
    id: "civil_hc_review",
    version: "1.0.0",
    caseType: "civil",
    fromCourt: "high_court",
    action: "review",
    toCourt: "high_court",
    limitationDays: 30,
    copyExclusionAllowed: true,
    lawReference: "Order XLVII, CPC; Article 124, Limitation Act",
    section: "Review Petition",
    confidenceLevel: "high",
    applicableJudgmentTypes: ["final", "interim"],
    additionalNotes:
      "Review petition in HC follows same grounds as District Court reviews.",
  },
  {
    id: "civil_hc_slp",
    version: "1.1.0",
    caseType: "civil",
    fromCourt: "high_court",
    action: "slp",
    toCourt: "supreme_court",
    limitationDays: 90,
    copyExclusionAllowed: true,
    lawReference: "Article 136, Constitution; Supreme Court Rules, 2013, Order XXI Rule 1; Article 133, Limitation Act",
    section: "Special Leave Petition",
    confidenceLevel: "high",
    applicableJudgmentTypes: ["final", "interim"],
    additionalNotes:
      "SLP can be filed against any order/judgment. 90 days from the judgment or order; 60 days from the date the High Court refuses a certificate of fitness. Subject to SC discretion.",
  },
  {
    id: "civil_hc_execution",
    version: "1.2.0",
    caseType: "civil",
    fromCourt: "high_court",
    action: "execution",
    toCourt: "high_court",
    limitationDays: null,
    limitationYears: 12, // twelve calendar years, counted by date
    copyExclusionAllowed: false,
    lawReference: "Article 136, Limitation Act, 1963",
    section: "Execution of Decree",
    confidenceLevel: "high",
    applicableJudgmentTypes: ["final"],
    additionalNotes:
      "12 years from when the decree becomes enforceable (Article 136). Exceptions: a decree granting a mandatory injunction must be executed within 3 years (Article 135, non-condonable under section 5); enforcement of a decree granting a perpetual injunction has no time limit (Proviso to Article 136).",
  },

  // ============================================
  // CIVIL CASES - Supreme Court
  // ============================================
  {
    id: "civil_sc_review",
    version: "1.1.0",
    caseType: "civil",
    fromCourt: "supreme_court",
    action: "review",
    toCourt: "supreme_court",
    limitationDays: 30,
    copyExclusionAllowed: true,
    lawReference: "Supreme Court Rules, 2013, Order XLVII Rule 2",
    section: "Review Petition",
    confidenceLevel: "high",
    applicableJudgmentTypes: ["final"],
    additionalNotes:
      "Review in SC is extremely limited. Error apparent on face of record required.",
  },
  {
    id: "civil_sc_curative",
    version: "1.1.0",
    caseType: "civil",
    fromCourt: "supreme_court",
    action: "curative",
    toCourt: "supreme_court",
    limitationDays: null,
    noFixedPeriod:
      "No fixed time limit: file within reasonable time from the review petition order (SC Rules 2013, Order XLVIII r.3)",
    copyExclusionAllowed: true,
    lawReference: "Supreme Court Rules, 2013, Order XLVIII Rule 3; Rupa Ashok Hurra v. Ashok Hurra (2002) 4 SCC 388",
    section: "Curative Petition",
    confidenceLevel: "medium",
    applicableJudgmentTypes: ["final"],
    additionalNotes:
      "Last remedy after review dismissed. Must be certified by Sr. Advocate. Very rare.",
  },

  // ============================================
  // CRIMINAL CASES - JMFC / Metropolitan Magistrate
  // ============================================
  {
    id: "criminal_jmfc_appeal_sessions",
    version: "1.2.0",
    caseType: "criminal",
    fromCourt: "jmfc",
    action: "appeal",
    toCourt: "sessions_court",
    limitationDays: 30,
    copyExclusionAllowed: true,
    lawReference: "Section 415, BNSS 2023 (formerly Section 374, CrPC); Article 115(b)(ii), Limitation Act",
    section: "Criminal Appeal to Sessions Court",
    confidenceLevel: "high",
    applicableJudgmentTypes: ["final"],
    additionalNotes:
      "Appeal against conviction by JMFC/Metropolitan Magistrate lies to Sessions Court within 30 days. Art. 115(b)(ii) — appeal to a court other than the High Court.",
  },
  {
    id: "criminal_jmfc_revision_sessions",
    version: "1.3.0",
    caseType: "criminal",
    fromCourt: "jmfc",
    action: "revision",
    toCourt: "sessions_court",
    limitationDays: 90,
    copyExclusionAllowed: true,
    lawReference: "Sections 438 & 440, BNSS 2023 (formerly Sections 397 & 399, CrPC); Article 131, Limitation Act, 1963",
    section: "Criminal Revision",
    confidenceLevel: "medium",
    applicableJudgmentTypes: ["final", "interim"],
    additionalNotes:
      "If an appeal lies and was not filed, the party who could have appealed cannot seek revision (Section 442(4), BNSS 2023). Under Section 438(2), BNSS 2023 (formerly Section 397(2), CrPC), revision is barred against purely interlocutory orders (only final or intermediate orders substantially affecting rights are revisable).",
  },

  // ============================================
  // CRIMINAL CASES - Chief Judicial Magistrate
  // ============================================
  {
    id: "criminal_cjm_appeal_sessions",
    version: "1.2.0",
    caseType: "criminal",
    fromCourt: "cjm",
    action: "appeal",
    toCourt: "sessions_court",
    limitationDays: 30,
    copyExclusionAllowed: true,
    lawReference: "Section 415, BNSS 2023 (formerly Section 374, CrPC); Article 115(b)(ii), Limitation Act",
    section: "Criminal Appeal to Sessions Court",
    confidenceLevel: "high",
    applicableJudgmentTypes: ["final"],
    additionalNotes:
      "Appeal against conviction by CJM lies to Sessions Court within 30 days. Art. 115(b)(ii) — appeal to a court other than the High Court.",
  },
  {
    id: "criminal_cjm_revision_sessions",
    version: "1.3.0",
    caseType: "criminal",
    fromCourt: "cjm",
    action: "revision",
    toCourt: "sessions_court",
    limitationDays: 90,
    copyExclusionAllowed: true,
    lawReference: "Sections 438 & 440, BNSS 2023 (formerly Sections 397 & 399, CrPC); Article 131, Limitation Act, 1963",
    section: "Criminal Revision",
    confidenceLevel: "medium",
    applicableJudgmentTypes: ["final", "interim"],
    additionalNotes:
      "If an appeal lies and was not filed, the party who could have appealed cannot seek revision (Section 442(4), BNSS 2023). Under Section 438(2), BNSS 2023 (formerly Section 397(2), CrPC), revision is barred against purely interlocutory orders (only final or intermediate orders substantially affecting rights are revisable).",
  },

  // ============================================
  // CRIMINAL CASES - Sessions Court
  // ============================================
  {
    id: "criminal_sessions_appeal_hc",
    version: "1.2.0",
    caseType: "criminal",
    fromCourt: "sessions_court",
    action: "appeal",
    toCourt: "high_court",
    limitationDays: 60,
    copyExclusionAllowed: true,
    lawReference: "Section 415, BNSS 2023 (formerly Section 374, CrPC); Article 115(b)(i), Limitation Act",
    section: "Criminal Appeal",
    confidenceLevel: "high",
    applicableJudgmentTypes: ["final"],
    additionalNotes:
      "Appeal against conviction by Sessions Court lies to High Court within 60 days. Art. 115(b)(i) — appeal to the High Court. An appeal against a death sentence is 30 days under Art. 115(a).",
  },
  {
    id: "criminal_sessions_revision_hc",
    version: "1.2.0",
    caseType: "criminal",
    fromCourt: "sessions_court",
    action: "revision",
    toCourt: "high_court",
    limitationDays: 90,
    copyExclusionAllowed: true,
    lawReference: "Sections 438 & 442, BNSS 2023 (formerly Sections 397 & 401, CrPC); Article 131, Limitation Act, 1963",
    section: "Criminal Revision",
    confidenceLevel: "medium",
    applicableJudgmentTypes: ["final", "interim"],
    additionalNotes:
      "If an appeal lies and was not filed, the party who could have appealed cannot seek revision (Section 442(4), BNSS 2023). Under Section 438(2), BNSS 2023 (formerly Section 397(2), CrPC), revision is barred against purely interlocutory orders (only final or intermediate orders substantially affecting rights are revisable).",
  },

  // ============================================
  // CRIMINAL CASES - High Court
  // ============================================
  {
    id: "criminal_hc_appeal_sc",
    version: "1.3.0",
    caseType: "criminal",
    fromCourt: "high_court",
    action: "appeal",
    toCourt: "supreme_court",
    limitationDays: 60,
    countedFrom: "the date the High Court grants the certificate of fitness, not the date of judgment.",
    startsFromCertificate: true,
    copyExclusionAllowed: true,
    lawReference: "Article 134(1)(c), Constitution; Supreme Court Rules, 2013, Order XX Rule 1",
    section: "Criminal Appeal to SC on a certificate",
    confidenceLevel: "high",
    applicableJudgmentTypes: ["final"],
    alternativeGroup: "criminal_hc_appeal_sc",
    additionalNotes:
      "The 60 days run from the grant of the certificate. Time taken to get a copy of the judgment, the certificate and the order granting it is excluded.",
  },
  {
    id: "criminal_hc_appeal_sc_of_right",
    version: "1.0.0",
    caseType: "criminal",
    fromCourt: "high_court",
    action: "appeal",
    toCourt: "supreme_court",
    limitationDays: 60,
    countedFrom: "the date of the judgment, final order or sentence. No certificate is needed.",
    copyExclusionAllowed: true,
    lawReference: "Article 134(1)(a) and (b), Constitution; Section 420, BNSS 2023 (formerly Section 379, CrPC); Supreme Court Rules, 2013, Order XX Rule 1",
    section: "Criminal Appeal to SC without a certificate",
    confidenceLevel: "high",
    applicableJudgmentTypes: ["final"],
    alternativeGroup: "criminal_hc_appeal_sc",
    additionalNotes:
      "An appeal lies without a certificate where the High Court reversed an acquittal and sentenced the accused to death, imprisonment for life or 10 years or more (Section 420, BNSS 2023; SC (Enlargement of Criminal Appellate Jurisdiction) Act, 1970), or took a case to itself for trial and passed a death sentence (Article 134(1)(b)).",
  },
  {
    id: "criminal_hc_slp",
    version: "1.2.0",
    caseType: "criminal",
    fromCourt: "high_court",
    action: "slp",
    toCourt: "supreme_court",
    limitationDays: 90,
    copyExclusionAllowed: true,
    lawReference: "Article 136, Constitution; Supreme Court Rules, 2013, Order XXII Rule 1(1); Article 133, Limitation Act, 1963",
    section: "SLP (Criminal)",
    confidenceLevel: "high",
    applicableJudgmentTypes: ["final", "interim"],
    additionalNotes:
      "Under Order XXII Rule 1(1), Supreme Court Rules, 2013, SLP in criminal matters is 90 days from the judgment or order, or 60 days in a case involving a sentence of death, or 60 days from the date the High Court refuses a certificate of fitness.",
  },

  // ============================================
  // CRIMINAL CASES - Supreme Court
  // ============================================
  {
    id: "criminal_sc_review",
    version: "1.1.0",
    caseType: "criminal",
    fromCourt: "supreme_court",
    action: "review",
    toCourt: "supreme_court",
    limitationDays: 30,
    copyExclusionAllowed: true,
    lawReference: "Supreme Court Rules, 2013, Order XLVII Rule 2",
    section: "Review Petition (Criminal)",
    confidenceLevel: "high",
    applicableJudgmentTypes: ["final"],
    additionalNotes: "Same as civil review. Very limited grounds.",
  },
  {
    id: "criminal_sc_curative",
    version: "1.1.0",
    caseType: "criminal",
    fromCourt: "supreme_court",
    action: "curative",
    toCourt: "supreme_court",
    limitationDays: null,
    noFixedPeriod:
      "No fixed time limit: file within reasonable time from the review petition order (SC Rules 2013, Order XLVIII r.3)",
    copyExclusionAllowed: true,
    lawReference: "Supreme Court Rules, 2013, Order XLVIII Rule 3; Rupa Ashok Hurra principle",
    section: "Curative Petition (Criminal)",
    confidenceLevel: "low",
    applicableJudgmentTypes: ["final"],
    additionalNotes:
      "Extremely rare. Must show gross miscarriage of justice. Death sentence cases given special consideration.",
  },

  // ============================================
  // CIVIL CASES - Family Court
  // ============================================
  {
    id: "civil_family_appeal_hc",
    version: "1.1.0",
    caseType: "civil",
    fromCourt: "family_court",
    action: "appeal",
    toCourt: "high_court",
    limitationDays: 30,
    copyExclusionAllowed: true,
    lawReference: "Section 19(3), Family Courts Act, 1984",
    section: "Appeal to High Court",
    confidenceLevel: "high",
    applicableJudgmentTypes: ["final"],
    additionalNotes:
      "Appeal from Family Court decree/order lies to High Court within 30 days. Note: This is shorter than the standard 90 days under Art. 116 — the Family Courts Act overrides the Limitation Act.",
  },
  {
    id: "civil_family_review",
    version: "1.1.0",
    caseType: "civil",
    fromCourt: "family_court",
    action: "review",
    toCourt: "family_court",
    limitationDays: 30,
    copyExclusionAllowed: true,
    lawReference: "Order XLVII CPC applied by analogy; Article 124",
    section: "Review Petition",
    confidenceLevel: "medium",
    applicableJudgmentTypes: ["final", "interim"],
    additionalNotes:
      "Review in Family Court follows general CPC principles. Error apparent on face of record required.",
  },
  {
    id: "civil_family_execution",
    version: "1.3.0",
    caseType: "civil",
    fromCourt: "family_court",
    action: "execution",
    toCourt: "family_court",
    limitationDays: null,
    limitationYears: 12, // twelve calendar years, counted by date
    copyExclusionAllowed: false,
    lawReference: "Article 136, Limitation Act, 1963",
    section: "Execution of Decree",
    confidenceLevel: "high",
    applicableJudgmentTypes: ["final"],
    additionalNotes:
      "Execution can be filed within 12 years from when the decree becomes enforceable (Article 136). Exceptions: a decree granting a mandatory injunction must be executed within 3 years (Article 135, non-condonable under section 5); enforcement of a decree granting a perpetual injunction has no time limit (Proviso to Article 136).",
  },

  // ============================================
  // CIVIL CASES - Commercial Court
  // ============================================
  {
    id: "civil_commercial_appeal_hc",
    version: "1.1.0",
    caseType: "civil",
    fromCourt: "commercial_court",
    action: "appeal",
    toCourt: "high_court",
    limitationDays: 60,
    copyExclusionAllowed: true,
    lawReference: "Section 13, Commercial Courts Act, 2015",
    section: "Appeal to Commercial Appellate Division",
    confidenceLevel: "high",
    applicableJudgmentTypes: ["final"],
    additionalNotes:
      "From a Commercial Court at District Judge level, or a Commercial Division, the appeal lies to the Commercial Appellate Division of the High Court within 60 days (section 13(1A)). From a Commercial Court below District Judge level it lies to the Commercial Appellate Court, also within 60 days (section 13(1)). This is shorter than the standard 90 days — the Commercial Courts Act overrides the Limitation Act.",
  },
  {
    id: "civil_commercial_review",
    version: "1.1.0",
    caseType: "civil",
    fromCourt: "commercial_court",
    action: "review",
    toCourt: "commercial_court",
    limitationDays: 30,
    copyExclusionAllowed: true,
    lawReference: "Order XLVII Rule 1, CPC read with Article 124",
    section: "Review of Judgment",
    confidenceLevel: "medium",
    applicableJudgmentTypes: ["final", "interim"],
    additionalNotes:
      "Review lies on grounds of discovery of new matter, mistake or error apparent on face of record.",
  },
  {
    id: "civil_commercial_execution",
    version: "1.3.0",
    caseType: "civil",
    fromCourt: "commercial_court",
    action: "execution",
    toCourt: "commercial_court",
    limitationDays: null,
    limitationYears: 12, // twelve calendar years, counted by date
    copyExclusionAllowed: false,
    lawReference: "Article 136, Limitation Act, 1963",
    section: "Execution of Decree",
    confidenceLevel: "high",
    applicableJudgmentTypes: ["final"],
    additionalNotes:
      "Execution can be filed within 12 years from when the decree becomes enforceable (Article 136). Exceptions: a decree granting a mandatory injunction must be executed within 3 years (Article 135, non-condonable under section 5); enforcement of a decree granting a perpetual injunction has no time limit (Proviso to Article 136).",
  },

  // ============================================
  // CIVIL CASES - District Consumer Commission
  // ============================================
  {
    id: "civil_consumer_district_appeal_state",
    version: "1.2.0",
    caseType: "civil",
    fromCourt: "consumer_district",
    action: "appeal",
    toCourt: "consumer_state",
    limitationDays: 45,
    copyExclusionAllowed: true,
    lawReference: "Section 41, Consumer Protection Act, 2019",
    section: "Appeal to State Consumer Commission",
    confidenceLevel: "high",
    applicableJudgmentTypes: ["final"],
    additionalNotes:
      "Appeal from District Consumer Commission lies to State Commission within 45 days of the date of the order (50% pre-deposit required). Further appeal to National Commission within 30 days under s.51(1) (from original orders) or s.51(2) (second appeal only on a substantial question of law); appeal to Supreme Court under s.67 (30 days) lies only against orders passed in NCDRC's original jurisdiction.",
  },

  // ============================================
  // WRIT CASES - High Court
  // ============================================
  {
    id: "writ_hc_slp",
    version: "1.0.0",
    caseType: "writ",
    fromCourt: "high_court",
    action: "slp",
    toCourt: "supreme_court",
    limitationDays: 90,
    copyExclusionAllowed: true,
    lawReference: "Article 136, Constitution",
    section: "SLP against Writ Order",
    confidenceLevel: "high",
    applicableJudgmentTypes: ["final", "interim"],
    additionalNotes:
      "SLP lies against any order of HC in writ jurisdiction. 90 days limitation.",
  },
  {
    id: "writ_hc_review",
    version: "1.0.0",
    caseType: "writ",
    fromCourt: "high_court",
    action: "review",
    toCourt: "high_court",
    limitationDays: 30,
    copyExclusionAllowed: true,
    lawReference: "Order XLVII CPC applied by analogy; HC Rules",
    section: "Review (Writ)",
    confidenceLevel: "medium",
    applicableJudgmentTypes: ["final"],
    additionalNotes:
      "Review of writ orders follows principles of Order XLVII CPC. Error apparent on record.",
  },
  {
    id: "writ_hc_appeal_sc",
    version: "1.2.0",
    caseType: "writ",
    fromCourt: "high_court",
    action: "appeal",
    toCourt: "supreme_court",
    limitationDays: 60,
    countedFrom: "the date the High Court grants the certificate of fitness, not the date of judgment.",
    startsFromCertificate: true,
    copyExclusionAllowed: true,
    lawReference: "Article 132/133, Constitution; Supreme Court Rules, 2013, Order XIX Rule 2",
    section: "Appeal (Constitutional)",
    confidenceLevel: "medium",
    applicableJudgmentTypes: ["final"],
    additionalNotes:
      "Appeal lies if the High Court certifies a substantial question of law of general importance. The 60 days run from the grant of the certificate.",
  },

  // ============================================
  // WRIT CASES - Supreme Court
  // ============================================
  {
    id: "writ_sc_review",
    version: "1.1.0",
    caseType: "writ",
    fromCourt: "supreme_court",
    action: "review",
    toCourt: "supreme_court",
    limitationDays: 30,
    copyExclusionAllowed: true,
    lawReference: "Supreme Court Rules, 2013, Order XLVII Rule 2",
    section: "Review (SC Writ)",
    confidenceLevel: "high",
    applicableJudgmentTypes: ["final"],
    additionalNotes: "Very limited. Error apparent on face of record.",
  },
  {
    id: "writ_sc_curative",
    version: "1.1.0",
    caseType: "writ",
    fromCourt: "supreme_court",
    action: "curative",
    toCourt: "supreme_court",
    limitationDays: null,
    noFixedPeriod:
      "No fixed time limit: file within reasonable time from the review petition order (SC Rules 2013, Order XLVIII r.3)",
    copyExclusionAllowed: true,
    lawReference: "Supreme Court Rules, 2013, Order XLVIII Rule 3; Rupa Ashok Hurra doctrine",
    section: "Curative (SC Writ)",
    confidenceLevel: "low",
    applicableJudgmentTypes: ["final"],
    additionalNotes:
      "Last resort. Gross violation of principles of natural justice required.",
  },
];

// Helper function to find applicable rules
export function findApplicableRules(
  caseType: string,
  fromCourt: string,
  judgmentType: string
): LimitationRule[] {
  return LIMITATION_RULES.filter(
    (rule) =>
      rule.caseType === caseType &&
      rule.fromCourt === fromCourt &&
      rule.applicableJudgmentTypes.includes(judgmentType as "final" | "interim")
  );
}

/** Heading shown over alternative routes, which are never chosen between by the tool. */
export const ALTERNATIVE_GROUP_NOTES: Record<string, string> = {
  civil_cjsd_appeal:
    "Your appeal goes to one of these courts, depending on the value of the suit and your state.",
  criminal_hc_appeal_sc:
    "Only one of these applies. Without a certificate, you can appeal only in the serious cases named on that card. Otherwise you need a certificate from the High Court.",
};

/** One sentence on appeals this calculator leaves out, where their absence could mislead. */
export function coverageNote(caseType: string, fromCourt: string, judgmentType: string): string | undefined {
  if (fromCourt === "consumer_district") {
    return "Review (section 40) and revision are not shown here. For those dates, choose Consumer complaint as what you are filing.";
  }
  if (caseType === "civil" && judgmentType === "interim" && fromCourt !== "high_court" && fromCourt !== "supreme_court") {
    return "Some interim orders can be appealed (Order XLIII Rule 1, CPC; section 13(1A), Commercial Courts Act). That appeal is not shown here and its time can be 30 days, so check this first.";
  }
  if (caseType === "criminal" && ["jmfc", "cjm", "sessions_court"].includes(fromCourt)) {
    return "An appeal date shown here is for an appeal against a conviction. An appeal against an acquittal has its own time and is not shown.";
  }
  if (caseType !== "criminal" && fromCourt === "high_court") {
    return "An appeal to a larger bench of the same High Court, usually 30 days (Article 117), is not shown here.";
  }
  return undefined;
}

// Get human-readable action names
export const ACTION_NAMES: Record<string, string> = {
  appeal: "Appeal",
  review: "Review Petition",
  revision: "Revision Petition",
  slp: "Special Leave Petition (SLP)",
  execution: "Execution Petition",
  curative: "Curative Petition",
};

// Get human-readable court names
export const COURT_NAMES: Record<string, string> = {
  civil_judge_junior: "Civil Judge (Junior Division)",
  civil_judge_senior: "Civil Judge (Senior Division)",
  city_civil_court: "City Civil Court, Bengaluru",
  district_court: "District Court",
  jmfc: "Judicial Magistrate First Class",
  cjm: "Chief Judicial Magistrate",
  sessions_court: "Sessions Court",
  family_court: "Family Court",
  commercial_court: "Commercial Court",
  consumer_district: "District Consumer Commission",
  consumer_state: "State Consumer Disputes Redressal Commission",
  high_court: "High Court",
  supreme_court: "Supreme Court of India",
};

// Confidence level explanations
export const CONFIDENCE_EXPLANATIONS: Record<string, string> = {
  high: "Statutory provision with clear timeline. High certainty.",
  medium:
    "Based on court rules or judicial precedent. May vary by jurisdiction.",
  low: "Discretionary or rarely exercised remedy. Seek legal advice.",
};
