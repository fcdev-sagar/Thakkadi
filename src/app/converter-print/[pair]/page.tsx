import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { TableNewToOld, TableOldToNew } from '@/components/converter/ConverterTables';
import '@/styles/converter.css';
import { PAIR_CONFIG, PAIR_IDS, type PairId } from '@/lib/converter/config';
import { VERIFICATION } from '@/data/verification';

export const dynamicParams = false;

export const metadata: Metadata = {
  title: 'Print version of the converter table',
  robots: { index: false, follow: false },
};

export function generateStaticParams() {
  return PAIR_IDS.map((pair) => ({ pair }));
}

export default async function PrintPage({ params }: { params: Promise<{ pair: string }> }) {
  const { pair } = await params;
  if (!PAIR_IDS.includes(pair as PairId)) notFound();
  const id = pair as PairId;
  const cfg = PAIR_CONFIG[id];
  const record = VERIFICATION[id];
  return (
    <div className="content-page converter-print">
      <h1>{cfg.oldLaw} to {cfg.newLaw} table</h1>
      <p className="converter-print-meta">
        {cfg.oldFull} and {cfg.newFull}. Checked on {record.checkedOn} against the NCRB Sankalan tables and the Gazette texts.
        The government publishes its tables &quot;for reference only&quot;. thakkadi.in/{cfg.slug}
      </p>
      <h2>{cfg.oldLaw} to {cfg.newLaw}</h2>
      <TableOldToNew pair={id} linkPages={false} brief />
      <h2>{cfg.newLaw} to {cfg.oldLaw}</h2>
      <TableNewToOld pair={id} brief />
    </div>
  );
}
