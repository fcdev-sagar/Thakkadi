import type { LegalSection } from '@/types/legal-reference';

const ACT_ID = 'constitution';

export const CONSTITUTION_SECTIONS: readonly LegalSection[] = [
  {
    id: `${ACT_ID}/article-132`,
    actId: ACT_ID,
    sectionType: 'article',
    number: '132',
    title: 'Appellate jurisdiction of Supreme Court in appeals from High Courts in certain cases',
    fullText:
      '(1) An appeal shall lie to the Supreme Court from any judgment, decree or final order of a High Court in the territory of India, whether in a civil, criminal or other proceeding, if the High Court certifies under Article 134A that the case involves a substantial question of law as to the interpretation of this Constitution.\n\n(2) [Omitted]\n\n(3) Where such a certificate is given, any party in the case may appeal to the Supreme Court on the ground that any such question as aforesaid has been wrongly decided.\n\nExplanation.—For the purposes of this article, the expression “final order” includes an order deciding an issue which, if decided in favour of the appellant, would be sufficient for the final disposal of the case.',
    summary:
      'Provides for appeal to the Supreme Court from High Court judgments involving substantial questions of law on constitutional interpretation.',
    externalUrl: 'https://indiankanoon.org/doc/783690/',
  },
  {
    id: `${ACT_ID}/article-133`,
    actId: ACT_ID,
    sectionType: 'article',
    number: '133',
    title: 'Appellate jurisdiction of Supreme Court in appeals from High Courts in regard to civil matters',
    fullText:
      '(1) An appeal shall lie to the Supreme Court from any judgment, decree or final order in a civil proceeding of a High Court in the territory of India if the High Court certifies under article 134A—\n(a) that the case involves a substantial question of law of general importance; and\n(b) that in the opinion of the High Court the said question needs to be decided by the Supreme Court.\n\n(2) Notwithstanding anything in article 132, any party appealing to the Supreme Court under clause (1) may urge as one of the grounds in such appeal that a substantial question of law as to the interpretation of this Constitution has been wrongly decided.\n\n(3) Notwithstanding anything in this article, no appeal shall, unless Parliament by law otherwise provides, lie to the Supreme Court from the judgment, decree or final order of one Judge of a High Court.',
    summary:
      'Provides for appeal to the Supreme Court from High Court civil proceedings involving substantial questions of law of general importance.',
    externalUrl: 'https://indiankanoon.org/doc/1325025/',
  },
  {
    id: `${ACT_ID}/article-134`,
    actId: ACT_ID,
    sectionType: 'article',
    number: '134',
    title: 'Appellate jurisdiction of Supreme Court in regard to criminal matters',
    fullText:
      '(1) An appeal shall lie to the Supreme Court from any judgment, final order or sentence in a criminal proceeding of a High Court in the territory of India if the High Court—\n(a) has on appeal reversed an order of acquittal of an accused person and sentenced him to death; or\n(b) has withdrawn for trial before itself any case from any Court subordinate to its authority and has in such trial convicted the accused person and sentenced him to death; or\n(c) certifies under article 134A that the case is a fit one for appeal to the Supreme Court:\n\nProvided that an appeal under sub-clause (c) shall lie subject to such provisions as may be made in that behalf under clause (1) of article 145 and to such conditions as the High Court may establish or require.\n\n(2) Parliament may by law confer on the Supreme Court any further powers to entertain and hear appeals from any judgment, final order or sentence in a criminal proceeding of a High Court in the territory of India subject to such conditions and limitations as may be specified in such law.',
    summary:
      'Provides for criminal appeals to the Supreme Court from High Court, including where the High Court reverses an acquittal and sentences to death.',
    externalUrl: 'https://indiankanoon.org/doc/1446285/',
  },
  {
    id: `${ACT_ID}/article-136`,
    actId: ACT_ID,
    sectionType: 'article',
    number: '136',
    title: 'Special leave to appeal by the Supreme Court',
    fullText:
      '(1) Notwithstanding anything in this Chapter, the Supreme Court may, in its discretion, grant special leave to appeal from any judgment, decree, determination, sentence or order in any cause or matter passed or made by any court or tribunal in the territory of India.\n\n(2) Nothing in clause (1) shall apply to any judgment, determination, sentence or order passed or made by any court or tribunal constituted by or under any law relating to the Armed Forces.',
    summary:
      'Confers discretionary power on the Supreme Court to grant special leave to appeal (SLP) from any court or tribunal in India, except military tribunals.',
    externalUrl: 'https://indiankanoon.org/doc/427855/',
  },
  {
    id: `${ACT_ID}/article-226`,
    actId: ACT_ID,
    sectionType: 'article',
    number: '226',
    title: 'Power of High Courts to issue certain writs',
    fullText:
      '(1) Notwithstanding anything in article 32, every High Court shall have power, throughout the territories in relation to which it exercises jurisdiction, to issue to any person or authority, including in appropriate cases, any Government, within those territories directions, orders or writs, including writs in the nature of habeas corpus, mandamus, prohibition, quo warranto and certiorari, or any of them, for the enforcement of any of the rights conferred by Part III and for any other purpose.\n\n(2) The power conferred by clause (1) to issue directions, orders or writs to any Government, authority or person may also be exercised by any High Court exercising jurisdiction in relation to the territories within which the cause of action, wholly or in part, arises for the exercise of such power, notwithstanding that the seat of such Government or authority or the residence of such person is not within those territories.\n\n(3) Where any party against whom an interim order, whether by way of injunction or stay or in any other manner, is made on, or in any proceedings relating to, a petition under clause (1), without—\n(a) furnishing to such party copies of such petition and all documents in support of the plea for such interim order; and\n(b) giving such party an opportunity of being heard,\nmakes an application to the High Court for the vacation of such order and furnishes a copy of such application to the party in whose favour such order has been made or the counsel of such party, the High Court shall dispose of the application within a period of two weeks from the date on which it is received or from the date on which the copy of such application is so furnished, whichever is later, or where the High Court is closed on the last day of that period, before the expiry of the next day afterwards on which the High Court is open; and if the application is not so disposed of, the interim order shall, on the expiry of that period, or, as the case may be, the expiry of the said next day, stand vacated.\n\n(4) The power conferred on a High Court by this article shall not be in derogation of the power conferred on the Supreme Court by clause (2) of article 32.',
    summary:
      'Empowers High Courts to issue writs (habeas corpus, mandamus, prohibition, quo warranto, certiorari) for enforcement of fundamental rights and for any other purpose.',
    externalUrl: 'https://indiankanoon.org/doc/1712542/',
  },
  {
    id: `${ACT_ID}/article-227`,
    actId: ACT_ID,
    sectionType: 'article',
    number: '227',
    title: 'Power of superintendence over all courts by the High Court',
    fullText:
      '(1) Every High Court shall have superintendence over all courts and tribunals throughout the territories in relation to which it exercises jurisdiction.\n\n(2) Without prejudice to the generality of the foregoing provision, the High Court may—\n(a) call for returns from such courts;\n(b) make and issue general rules and prescribe forms for regulating the practice and proceedings of such courts; and\n(c) prescribe forms in which books, entries and accounts shall be kept by the officers of any such courts.\n\n(3) The High Court may also settle tables of fees to be allowed to the sheriff and all clerks and officers of such courts and to attorneys, advocates and pleaders practising therein:\nProvided that any rules made, forms prescribed or tables settled under clause (2) or clause (3) shall not be inconsistent with the provision of any law for the time being in force, and shall require the previous approval of the Governor.\n\n(4) Nothing in this article shall be deemed to confer on a High Court powers of superintendence over any court or tribunal constituted by or under any law relating to the Armed Forces.',
    summary:
      'Confers the power of superintendence on High Courts over all courts and tribunals within their jurisdiction.',
    externalUrl: 'https://indiankanoon.org/doc/1331149/',
  },
] as const;
