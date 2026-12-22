import type { FamilyDeedKind } from '@/types/stamp-duty';

// Who counts as family for the fixed duty. Source: Art. 28(b) Explanation, Art. 48A(ii), Art. 45(b), Art. 41(eb).
export const FAMILY_MEMBERS: Record<FamilyDeedKind, string> = {
  gift:
    'father, mother, husband, wife, son, daughter, daughter-in-law, brothers, sisters and grandchildren. A son-in-law does not qualify.',
  settlement:
    'father, mother, husband, wife, son, daughter, daughter-in-law, brothers, sisters and grandchildren. A son-in-law does not qualify.',
  release:
    'husband, wife, son, daughter, father, mother, brother, the wife or children of a predeceased brother, sister, the husband or children of a predeceased sister, the wife of a predeceased son, and the children of a predeceased son or predeceased daughter. A son-in-law does not qualify.',
  poa:
    'father, mother, wife, husband, son, daughter, brother or sister (when given without consideration). Grandchildren, daughter-in-law and son-in-law are not included.',
};
