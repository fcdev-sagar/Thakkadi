import type { ReactNode } from 'react';
import Breadcrumbs from '@/components/shared/Breadcrumbs';
import Disclaimer from '@/components/shared/Disclaimer';
import LawCheck from '@/components/shared/LawCheck';
import WorkedExamples from '@/components/seo/WorkedExamples';
import JsonLd from '@/components/seo/JsonLd';
import { buildWebApplicationSchema } from '@/lib/seo/json-ld';
import type { ToolId } from '@/data/verification';
import '@/styles/answers.css';
import '@/styles/tools.css';

interface ToolFrameProps {
  readonly tool: ToolId;
  readonly name: string;
  readonly path: string;
  readonly description: string;
  readonly breadcrumb: string;
  /** The calculator: heading, form and result. */
  readonly children: ReactNode;
  /** Plain server-rendered tables and notes below the calculator. */
  readonly reference: ReactNode;
}

/** Page frame for the new tools: breadcrumbs, calculator, reference tables, worked examples and the law check. */
export default function ToolFrame({ tool, name, path, description, breadcrumb, children, reference }: ToolFrameProps) {
  return (
    <>
      <JsonLd data={buildWebApplicationSchema({ name, url: path, description })} />
      <div className="calculator-breadcrumbs"><div className="pt-6"><Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: breadcrumb }]} /></div></div>
      <div className="tool-page">
        {children}
        <div className="tool-reference calculator-page answer-page max-w-3xl mx-auto w-full px-4">{reference}</div>
      </div>
      <div className="calculator-faq">
        <WorkedExamples tool={tool} />
        <LawCheck tool={tool} />
        <div className="mt-6 mb-8"><Disclaimer /></div>
      </div>
    </>
  );
}
