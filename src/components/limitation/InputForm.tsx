'use client';

import ToolIcon, { type ToolKind } from '@/components/shared/ToolIcon';
import { useState, useEffect, useRef } from 'react';
import { LIMITATION_RULES } from '@/data/limitation-rules';
import type { CaseInput, CaseType, CourtLevel, JudgmentType, CertifiedCopyDates } from '@/types/limitation';

interface InputFormProps {
  onSubmit: (input: CaseInput) => void;
  isLoading: boolean;
}

const CASE_TYPES: { value: CaseType; label: string; description: string; icon: ToolKind }[] = [
  { value: 'civil', label: 'Civil Case', description: 'Money suits, property disputes, contracts, family matters', icon: 'scales' },
  { value: 'criminal', label: 'Criminal Case', description: 'Criminal trials, bail matters, appeals against conviction', icon: 'shield' },
  { value: 'writ', label: 'Writ Petition', description: 'Constitutional remedies under Article 226/32', icon: 'document' },
];

interface CourtOption {
  value: CourtLevel;
  label: string;
  subtitle?: string;
}

interface CourtGroup {
  heading: string;
  courts: CourtOption[];
}

const COURT_LEVELS: Record<CaseType, CourtGroup[]> = {
  civil: [
    {
      heading: 'Subordinate Courts',
      courts: [
        { value: 'civil_judge_junior', label: 'Civil Judge (Junior Division)', subtitle: 'In Karnataka, civil suits up to Rs 15 lakh (from 19 June 2024)' },
        { value: 'civil_judge_senior', label: 'Civil Judge (Senior Division)', subtitle: 'In Karnataka, civil suits of any value' },
        { value: 'city_civil_court', label: 'City Civil Court, Bengaluru', subtitle: 'Civil suits of any value arising in Bengaluru city. Appeals go to the High Court' },
        { value: 'district_court', label: 'District Court', subtitle: 'District Judge / Addl. District Judge' },
      ],
    },
    {
      heading: 'Special Courts',
      courts: [
        { value: 'family_court', label: 'Family Court', subtitle: 'Matrimonial disputes, custody, maintenance' },
        { value: 'commercial_court', label: 'Commercial Court', subtitle: 'Commercial disputes above Rs. 3 lakh' },
        { value: 'consumer_district', label: 'District Consumer Commission', subtitle: 'Consumer disputes (District level)' },
      ],
    },
    {
      heading: 'Higher Courts',
      courts: [
        { value: 'high_court', label: 'High Court' },
        { value: 'supreme_court', label: 'Supreme Court' },
      ],
    },
  ],
  criminal: [
    {
      heading: 'Subordinate Courts',
      courts: [
        { value: 'jmfc', label: 'JMFC / Metropolitan Magistrate', subtitle: 'Judicial Magistrate First Class; Metropolitan Magistrate in metro cities' },
        { value: 'cjm', label: 'Chief Judicial Magistrate', subtitle: 'CJM — heads the magistracy at district level' },
        { value: 'sessions_court', label: 'Sessions Court', subtitle: 'Sessions Judge / Addl. Sessions Judge' },
      ],
    },
    {
      heading: 'Higher Courts',
      courts: [
        { value: 'high_court', label: 'High Court' },
        { value: 'supreme_court', label: 'Supreme Court' },
      ],
    },
  ],
  writ: [
    {
      heading: 'Courts',
      courts: [
        { value: 'high_court', label: 'High Court' },
        { value: 'supreme_court', label: 'Supreme Court' },
      ],
    },
  ],
};

const JUDGMENT_TYPES: { value: JudgmentType; label: string; description: string }[] = [
  { value: 'final', label: 'Final Judgment / Decree', description: 'Concludes the matter completely' },
  { value: 'interim', label: 'Interim Order', description: 'Temporary or interlocutory order' },
];

const AUTO_ADVANCE_DELAY_MS = 300;

function AlertErrorIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, marginTop: '2px' }} aria-hidden="true">
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="8" x2="12" y2="12" />
      <line x1="12" y1="16" x2="12.01" y2="16" />
    </svg>
  );
}

function AlertWarningIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, marginTop: '2px' }} aria-hidden="true">
      <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
      <line x1="12" y1="9" x2="12" y2="13" />
      <line x1="12" y1="17" x2="12.01" y2="17" />
    </svg>
  );
}

function AlertInfoIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, marginTop: '2px' }} aria-hidden="true">
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="16" x2="12" y2="12" />
      <line x1="12" y1="8" x2="12.01" y2="8" />
    </svg>
  );
}

export default function InputForm({ onSubmit, isLoading }: InputFormProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const previousStep = useRef(1);
  const [step, setStep] = useState(1);
  const [caseType, setCaseType] = useState<CaseType | ''>('');
  const [courtLevel, setCourtLevel] = useState<CourtLevel | ''>('');
  const [judgmentType, setJudgmentType] = useState<JudgmentType | ''>('');
  const [judgmentDate, setJudgmentDate] = useState('');
  const [certificateDate, setCertificateDate] = useState('');
  const [showCertifiedCopy, setShowCertifiedCopy] = useState(false);
  const [certifiedCopy, setCertifiedCopy] = useState<CertifiedCopyDates>({});
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Track whether the user just navigated back (to prevent re-advance on same selection)
  const navigatedBackRef = useRef(false);
  const prevCaseTypeRef = useRef<CaseType | ''>('');
  const prevCourtLevelRef = useRef<CourtLevel | ''>('');
  const prevJudgmentTypeRef = useRef<JudgmentType | ''>('');

  // Auto-advance for Steps 1-3: selection triggers advance after 300ms visual feedback
  useEffect(() => {
    if (caseType && step === 1) {
      // If navigated back and re-selected the same value, don't auto-advance
      if (navigatedBackRef.current && caseType === prevCaseTypeRef.current) {
        navigatedBackRef.current = false;
        return;
      }
      navigatedBackRef.current = false;
      prevCaseTypeRef.current = caseType;
      const timer = setTimeout(() => setStep(2), AUTO_ADVANCE_DELAY_MS);
      return () => clearTimeout(timer);
    }
  }, [caseType, step]);

  useEffect(() => {
    if (courtLevel && step === 2) {
      if (navigatedBackRef.current && courtLevel === prevCourtLevelRef.current) {
        navigatedBackRef.current = false;
        return;
      }
      navigatedBackRef.current = false;
      prevCourtLevelRef.current = courtLevel;
      const timer = setTimeout(() => setStep(3), AUTO_ADVANCE_DELAY_MS);
      return () => clearTimeout(timer);
    }
  }, [courtLevel, step]);

  useEffect(() => {
    if (judgmentType && step === 3) {
      if (navigatedBackRef.current && judgmentType === prevJudgmentTypeRef.current) {
        navigatedBackRef.current = false;
        return;
      }
      navigatedBackRef.current = false;
      prevJudgmentTypeRef.current = judgmentType;
      const timer = setTimeout(() => setStep(4), AUTO_ADVANCE_DELAY_MS);
      return () => clearTimeout(timer);
    }
  }, [judgmentType, step]);

  useEffect(() => {
    if (previousStep.current !== step) {
      const heading = formRef.current?.querySelector('h2');
      heading?.setAttribute('tabindex', '-1');
      heading?.focus();
      previousStep.current = step;
    }
  }, [step]);

  const validateStep = (currentStep: number): boolean => {
    const newErrors: Record<string, string> = {};

    if (currentStep === 1 && !caseType) {
      newErrors.caseType = 'Please select a case type';
    }
    if (currentStep === 2 && !courtLevel) {
      newErrors.courtLevel = 'Please select the court';
    }
    if (currentStep === 3 && !judgmentType) {
      newErrors.judgmentType = 'Please select judgment type';
    }
    if (currentStep === 4 && !judgmentDate) {
      newErrors.judgmentDate = 'Please enter the judgment date';
    }
    if (currentStep === 4 && asksCertificate && certificateDate && judgmentDate && certificateDate < judgmentDate) {
      newErrors.certificateDate = 'The certificate cannot be dated before the judgment';
    }

    if (currentStep === 4) {
      for (const field of formRef.current?.querySelectorAll<HTMLInputElement>('input[type="date"]') ?? []) {
        if (field.value && !field.validity.valid) newErrors[field.id === 'judgment-date' ? 'judgmentDate' : field.id === 'certificate-date' ? 'certificateDate' : field.id] = field.validationMessage;
      }
    }
    setErrors(newErrors);
    const firstError = Object.keys(newErrors)[0];
    if (firstError) document.getElementById(firstError === 'judgmentDate' ? 'judgment-date' : firstError === 'certificateDate' ? 'certificate-date' : firstError)?.focus();
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(step)) {
      if (step < 5) {
        setStep(step + 1);
      }
    }
  };

  const handleBack = () => {
    if (step > 1) {
      navigatedBackRef.current = true;
      setStep(step - 1);
    }
  };

  const handleSubmit = () => {
    if (!caseType || !courtLevel || !judgmentType || !judgmentDate) {
      return;
    }

    const input: CaseInput = {
      caseType,
      courtLevel,
      judgmentType,
      judgmentDate,
      certificateDate: asksCertificate && certificateDate ? certificateDate : undefined,
      certifiedCopy: showCertifiedCopy && (certifiedCopy.appliedDate || certifiedCopy.receivedDate)
        ? certifiedCopy
        : undefined,
    };

    onSubmit(input);
  };

  const today = new Date().toISOString().split('T')[0];
  // Appeals to the Supreme Court on a High Court certificate count from the certificate, not the judgment.
  const asksCertificate = LIMITATION_RULES.some(
    (r) => r.startsFromCertificate && r.caseType === caseType && r.fromCourt === courtLevel && r.applicableJudgmentTypes.includes(judgmentType as JudgmentType),
  );

  return (
    <form
      ref={formRef}
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        if (step === 4) {
          handleNext();
        } else if (step === 5) {
          handleSubmit();
        }
      }}
      className="card limitation-wizard"
    >
      <div className="wizard-progress" role="status">
        <span>Step {step} of 5 · {['Case type', 'Court', 'Order', 'Dates', 'Review'][step - 1]}</span>
        <div className="wizard-progress-track" aria-hidden="true">{[1, 2, 3, 4, 5].map((item) => <span key={item} data-complete={item <= step} />)}</div>
      </div>
      {/* Step 1: Case Type */}
      {step === 1 && (
        <div className="animate-fade-in">
          <div className="wizard-heading">
            <h2 className="text-2xl font-extrabold mb-2" style={{ color: 'var(--color-text-primary)', fontFamily: 'var(--font-display)', letterSpacing: '-0.01em' }}>
              What type of case is this?
            </h2>
            <p style={{ color: 'var(--color-text-secondary)' }}>Choose a case type to continue</p>
          </div>
          <div className="space-y-4">
            {CASE_TYPES.map((type, index) => (
              <button
                type="button"
                key={type.value}
                aria-pressed={caseType === type.value}
                onClick={() => { setCaseType(type.value); setCourtLevel(''); setErrors({}); }}
                className={`selection-card ${caseType === type.value ? 'selected' : ''} stagger-${index + 1}`}
              >
                <div className="flex items-start gap-4">
                  <span className="choice-icon"><ToolIcon kind={type.icon} /></span>
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-lg" style={{ color: 'var(--color-text-primary)' }}>{type.label}</div>
                    <div className="text-sm mt-1" style={{ color: 'var(--color-text-secondary)' }}>{type.description}</div>
                  </div>
                </div>
              </button>
            ))}
          </div>
          {errors.caseType && <div className="alert alert-danger mt-4"><AlertErrorIcon /><span>{errors.caseType}</span></div>}
        </div>
      )}

      {/* Step 2: Court Level */}
      {step === 2 && caseType && (
        <div className="animate-fade-in">
          <div className="wizard-heading">
            <h2 className="text-2xl font-extrabold mb-2" style={{ color: 'var(--color-text-primary)', fontFamily: 'var(--font-display)', letterSpacing: '-0.01em' }}>
              Which court passed the judgment?
            </h2>
            <p style={{ color: 'var(--color-text-secondary)' }}>Select the court that delivered the order</p>
          </div>
          <div className="space-y-6">
            {COURT_LEVELS[caseType].map((group) => (
              <div key={group.heading}>
                <div
                  className="flex items-center gap-3 mb-3 px-1"
                >
                  <div className="h-px flex-1" style={{ background: 'var(--color-border)' }} />
                  <span
                    className="text-xs font-semibold uppercase tracking-widest"
                    style={{ color: 'var(--color-text-tertiary)' }}
                  >
                    {group.heading}
                  </span>
                  <div className="h-px flex-1" style={{ background: 'var(--color-border)' }} />
                </div>
                <div className="space-y-3">
                  {group.courts.map((court) => (
                    <button
                      type="button"
                      key={court.value}
                      aria-pressed={courtLevel === court.value}
                      onClick={() => { setCourtLevel(court.value); setErrors({}); }}
                      className={`selection-card ${courtLevel === court.value ? 'selected' : ''}`}
                    >
                      <div className="flex items-start gap-4">
                        <span className="choice-icon"><ToolIcon kind="court" /></span>
                        <div className="flex-1 text-left">
                          <div className="font-semibold text-lg" style={{ color: 'var(--color-text-primary)' }}>{court.label}</div>
                          {court.subtitle && (
                            <div className="text-sm mt-0.5" style={{ color: 'var(--color-text-secondary)' }}>{court.subtitle}</div>
                          )}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
          {errors.courtLevel && <div className="alert alert-danger mt-4"><AlertErrorIcon /><span>{errors.courtLevel}</span></div>}
        </div>
      )}

      {/* Step 3: Judgment Type */}
      {step === 3 && (
        <div className="animate-fade-in">
          <div className="wizard-heading">
            <h2 className="text-2xl font-extrabold mb-2" style={{ color: 'var(--color-text-primary)', fontFamily: 'var(--font-display)', letterSpacing: '-0.01em' }}>
              What type of order is this?
            </h2>
            <p style={{ color: 'var(--color-text-secondary)' }}>Is it a final judgment or an interim order?</p>
          </div>
          <div className="space-y-4">
            {JUDGMENT_TYPES.map((type, index) => (
              <button
                type="button"
                key={type.value}
                aria-pressed={judgmentType === type.value}
                onClick={() => { setJudgmentType(type.value); setErrors({}); }}
                className={`selection-card ${judgmentType === type.value ? 'selected' : ''} stagger-${index + 1}`}
              >
                <div className="flex items-start gap-4">
                  <span className="choice-icon"><ToolIcon kind={type.value === 'final' ? 'check' : 'pause'} /></span>
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-lg" style={{ color: 'var(--color-text-primary)' }}>{type.label}</div>
                    <div className="text-sm mt-1" style={{ color: 'var(--color-text-secondary)' }}>{type.description}</div>
                  </div>
                </div>
              </button>
            ))}
          </div>
          {errors.judgmentType && <div className="alert alert-danger mt-4"><AlertErrorIcon /><span>{errors.judgmentType}</span></div>}
        </div>
      )}

      {/* Step 4: Dates */}
      {step === 4 && (
        <div className="animate-fade-in">
          <div className="wizard-heading">
            <h2 className="text-2xl font-extrabold mb-2" style={{ color: 'var(--color-text-primary)', fontFamily: 'var(--font-display)', letterSpacing: '-0.01em' }}>
              When was the judgment delivered?
            </h2>
            <p style={{ color: 'var(--color-text-secondary)' }}>Enter the date of the order/judgment</p>
          </div>
          <div className="max-w-md mx-auto">
            <div className="mb-6">
              <label htmlFor="judgment-date" className="input-label">
                <span className="flex items-center gap-2">Judgment Date <span style={{ color: 'var(--color-accent)' }}>*</span></span>
              </label>
              <input id="judgment-date" aria-required="true" aria-invalid={errors.judgmentDate ? true : undefined} aria-describedby={errors.judgmentDate ? 'judgment-date-error' : undefined} type="date" value={judgmentDate} max={today} onChange={(e) => { setJudgmentDate(e.target.value); setErrors({}); }} className="input" />
              {errors.judgmentDate && <p id="judgment-date-error" role="alert" className="form-error">{errors.judgmentDate}</p>}
            </div>
            {asksCertificate && (
              <div className="mb-6">
                <label htmlFor="certificate-date" className="input-label">
                  Date the High Court granted the certificate to appeal (if any)
                  <span className="badge badge-success text-xs ml-2">Optional</span>
                </label>
                <input id="certificate-date" aria-invalid={errors.certificateDate ? true : undefined} aria-describedby={['certificate-date-help', errors.certificateDate ? 'certificate-date-error' : null].filter(Boolean).join(' ')} type="date" value={certificateDate} min={judgmentDate} max={today} onChange={(e) => { setCertificateDate(e.target.value); setErrors({}); }} className="input" />
                <p id="certificate-date-help" className="form-help">An appeal to the Supreme Court is counted from this date, not from the judgment. Leave it empty if the High Court has not granted it yet{caseType === 'criminal' ? ', or if your appeal needs no certificate' : ''}.</p>
                {errors.certificateDate && <p id="certificate-date-error" role="alert" className="form-error">{errors.certificateDate}</p>}
              </div>
            )}
            <div style={{ borderTop: '1px solid var(--color-border)', paddingTop: '1.5rem' }}>
              <button type="button" aria-expanded={showCertifiedCopy} aria-controls="certified-copy-fields" onClick={() => setShowCertifiedCopy(!showCertifiedCopy)} className="flex items-center gap-2 font-medium transition-colors" style={{ color: 'var(--color-text-secondary)' }}>
                <span className={`transform transition-transform ${showCertifiedCopy ? 'rotate-90' : ''}`}>{'\u25B6'}</span>
                <span>Add certified copy dates</span>
                <span className="badge badge-success text-xs">Optional</span>
              </button>
              {showCertifiedCopy && (
                <div id="certified-copy-fields" className="mt-4 p-5 rounded-xl border animate-fade-in-scale" style={{ background: 'var(--color-surface-muted)', borderColor: 'var(--color-border)' }}>
                  <div className="alert alert-info mb-4">
                    <AlertInfoIcon />
                    <span className="text-sm">Time taken to obtain certified copy may be excluded from limitation period (Section 12(2), Limitation Act)</span>
                  </div>
                  <div className="space-y-4">
                    <div>
                      <label htmlFor="copy-appliedDate" className="input-label">Date Applied for Copy</label>
                      <input aria-invalid={errors['copy-appliedDate'] ? true : undefined} aria-describedby={errors['copy-appliedDate'] ? 'copy-appliedDate-error' : undefined} id="copy-appliedDate" type="date" value={certifiedCopy.appliedDate || ''} max={today} min={judgmentDate} onChange={(e) => { setCertifiedCopy({ ...certifiedCopy, appliedDate: e.target.value }); setErrors({}); }} className="input" />
                      {errors['copy-appliedDate'] && <p id="copy-appliedDate-error" role="alert" className="form-error">{errors['copy-appliedDate']}</p>}
                    </div>
                    <div>
                      <label htmlFor="copy-readyDate" className="input-label">Date Copy Was Ready</label>
                      <input aria-invalid={errors['copy-readyDate'] ? true : undefined} aria-describedby={errors['copy-readyDate'] ? 'copy-readyDate-error' : undefined} id="copy-readyDate" type="date" value={certifiedCopy.readyDate || ''} max={today} min={certifiedCopy.appliedDate || judgmentDate} onChange={(e) => { setCertifiedCopy({ ...certifiedCopy, readyDate: e.target.value }); setErrors({}); }} className="input" />
                      {errors['copy-readyDate'] && <p id="copy-readyDate-error" role="alert" className="form-error">{errors['copy-readyDate']}</p>}
                    </div>
                    <div>
                      <label htmlFor="copy-receivedDate" className="input-label">Date Copy Received</label>
                      <input aria-invalid={errors['copy-receivedDate'] ? true : undefined} aria-describedby={errors['copy-receivedDate'] ? 'copy-receivedDate-error' : undefined} id="copy-receivedDate" type="date" value={certifiedCopy.receivedDate || ''} max={today} min={certifiedCopy.readyDate || certifiedCopy.appliedDate || judgmentDate} onChange={(e) => { setCertifiedCopy({ ...certifiedCopy, receivedDate: e.target.value }); setErrors({}); }} className="input" />
                      {errors['copy-receivedDate'] && <p id="copy-receivedDate-error" role="alert" className="form-error">{errors['copy-receivedDate']}</p>}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Step 5: Review & Submit */}
      {step === 5 && (
        <div className="animate-fade-in">
          <div className="wizard-heading">
            <h2 className="text-2xl font-extrabold mb-2" style={{ color: 'var(--color-text-primary)', fontFamily: 'var(--font-display)', letterSpacing: '-0.01em' }}>
              Review Your Information
            </h2>
            <p style={{ color: 'var(--color-text-secondary)' }}>Please verify the details before calculating</p>
          </div>
          <div className="max-w-lg mx-auto">
            <div className="rounded-xl p-6 border" style={{ background: 'var(--color-surface-muted)', borderColor: 'var(--color-border)' }}>
              <div className="space-y-4">
                <div className="flex justify-between items-center py-3" style={{ borderBottom: '1px solid var(--color-border)' }}>
                  <span className="flex items-center gap-2" style={{ color: 'var(--color-text-secondary)' }}>Case Type</span>
                  <span className="font-semibold" style={{ color: 'var(--color-text-primary)' }}>{CASE_TYPES.find((t) => t.value === caseType)?.label}</span>
                </div>
                <div className="flex justify-between items-center py-3" style={{ borderBottom: '1px solid var(--color-border)' }}>
                  <span className="flex items-center gap-2" style={{ color: 'var(--color-text-secondary)' }}>Court</span>
                  <span className="font-semibold" style={{ color: 'var(--color-text-primary)' }}>{caseType && COURT_LEVELS[caseType as CaseType].flatMap((g) => g.courts).find((c) => c.value === courtLevel)?.label}</span>
                </div>
                <div className="flex justify-between items-center py-3" style={{ borderBottom: '1px solid var(--color-border)' }}>
                  <span className="flex items-center gap-2" style={{ color: 'var(--color-text-secondary)' }}>Order Type</span>
                  <span className="font-semibold" style={{ color: 'var(--color-text-primary)' }}>{JUDGMENT_TYPES.find((t) => t.value === judgmentType)?.label}</span>
                </div>
                <div className="flex justify-between items-center py-3">
                  <span className="flex items-center gap-2" style={{ color: 'var(--color-text-secondary)' }}>Judgment Date</span>
                  <span className="font-semibold" style={{ color: 'var(--color-text-primary)' }}>{judgmentDate && new Date(`${judgmentDate}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                </div>
                {asksCertificate && certificateDate && (
                  <div className="flex justify-between items-center py-3" style={{ borderTop: '1px solid var(--color-border)' }}>
                    <span style={{ color: 'var(--color-text-secondary)' }}>Certificate Date</span>
                    <span className="font-semibold" style={{ color: 'var(--color-text-primary)' }}>{new Date(`${certificateDate}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                  </div>
                )}
                {showCertifiedCopy && certifiedCopy.appliedDate && (
                  <div className="pt-4 mt-2" style={{ borderTop: '2px dashed var(--color-border)' }}>
                    <p className="text-sm font-medium mb-3" style={{ color: 'var(--color-text-secondary)' }}>Certified Copy Details:</p>
                    {certifiedCopy.appliedDate && <div className="flex justify-between text-sm py-1"><span style={{ color: 'var(--color-text-secondary)' }}>Applied:</span><span className="font-medium">{new Date(`${certifiedCopy.appliedDate}T00:00:00`).toLocaleDateString('en-IN')}</span></div>}
                    {certifiedCopy.readyDate && <div className="flex justify-between text-sm py-1"><span style={{ color: 'var(--color-text-secondary)' }}>Ready:</span><span className="font-medium">{new Date(`${certifiedCopy.readyDate}T00:00:00`).toLocaleDateString('en-IN')}</span></div>}
                    {certifiedCopy.receivedDate && <div className="flex justify-between text-sm py-1"><span style={{ color: 'var(--color-text-secondary)' }}>Received:</span><span className="font-medium">{new Date(`${certifiedCopy.receivedDate}T00:00:00`).toLocaleDateString('en-IN')}</span></div>}
                  </div>
                )}
              </div>
            </div>
            <div className="alert alert-warning mt-6">
              <AlertWarningIcon />
              <div>
                <p className="font-semibold">Important Disclaimer</p>
                <p className="text-sm mt-1">This tool provides indicative timelines only. Actual limitation may vary based on specific circumstances, court rules, and judicial discretion. This is not legal advice.</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Navigation */}
      <div className="wizard-actions flex justify-between items-center">
        {step > 1 ? <button type="button" onClick={handleBack} className="btn btn-ghost"><span>{'\u2190'}</span><span>Back</span></button> : <div />}
        {step === 4 ? (
          <button type="submit" className="btn-primary"><span>Continue</span> <span aria-hidden="true">{'\u2192'}</span></button>
        ) : step === 5 ? (
          <button type="submit" disabled={isLoading} className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed">
            {isLoading ? (
              <>
                <svg className="animate-spin" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                </svg>
                <span>Calculating...</span>
              </>
            ) : (
              <>
                <span>Calculate Limitation</span>{' '}
                <span aria-hidden="true">{'\u2192'}</span>
              </>
            )}
          </button>
        ) : null}
      </div>
    </form>
  );
}
