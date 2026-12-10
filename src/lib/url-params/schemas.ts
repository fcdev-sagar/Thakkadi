import { z } from 'zod';

/** Limitation calculator URL params */
export const limitationParamsSchema = z.object({
  ct: z.enum(['civil', 'criminal', 'writ']).optional(),
  cl: z.enum([
    'civil_judge_junior',
    'civil_judge_senior',
    'district_court',
    'jmfc',
    'cjm',
    'sessions_court',
    'family_court',
    'commercial_court',
    'consumer_district',
    'consumer_state',
    'high_court',
    'supreme_court',
  ]).optional(),
  jt: z.enum(['final', 'interim']).optional(),
  jd: z.string().optional(), // judgment date ISO
  ca: z.string().optional(), // certified copy applied date
  cb: z.string().optional(), // certified copy ready date
  cr: z.string().optional(), // certified copy received date
  cd: z.string().optional(), // date the High Court granted the certificate to appeal
});

export type LimitationParams = z.infer<typeof limitationParamsSchema>;

/** Court fee calculator URL params */
export const courtFeeParamsSchema = z.object({
  g: z.string().optional(), // group
  s: z.string().optional(), // suit type id
  v: z.string().optional(), // JSON-encoded input values
});

export type CourtFeeParams = z.infer<typeof courtFeeParamsSchema>;

/** Stamp duty calculator URL params */
export const stampDutyParamsSchema = z.object({
  c: z.string().optional(),  // category
  i: z.string().optional(),  // instrument id
  pv: z.string().optional(), // value
  // city / town / village; bbmp, bmrda, municipal and rural are links made before the 2026-12 rebuild
  loc: z.enum(['city', 'town', 'village', 'bbmp', 'bmrda', 'municipal', 'rural']).optional(),
  bm: z.enum(['1', '0']).optional(),   // inside BMRDA
  ud: z.enum(['1', '0']).optional(),   // inside an Urban Development Authority area
  fam: z.enum(['1', '0']).optional(),  // is family
  fs: z.enum(['1', '0']).optional(),   // first sale of a new flat
  ly: z.string().optional(), // lease years
  lu: z.enum(['residential', 'commercial']).optional(), // lease use
  ra: z.string().optional(), // average annual rent
  pr: z.string().optional(), // premium, fine, advance
  pp: z.enum(['1', '0']).optional(),   // perpetual lease
  at: z.enum(['up_to_5', 'six_to_ten']).optional(), // attorneys
  sh: z.string().optional(), // share count
});

export type StampDutyParams = z.infer<typeof stampDutyParamsSchema>;
