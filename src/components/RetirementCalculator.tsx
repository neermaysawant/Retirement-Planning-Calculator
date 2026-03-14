'use client';

import { useState, useMemo, useCallback, useId } from 'react';
import dynamic from 'next/dynamic';
import {
  calculateRetirement,
  getAccumulationPhase,
  getWithdrawalPhase,
  formatINR,
  validateRetirementInputs,
  type RetirementInputs,
  type ValidationErrors,
} from '@/lib/retirementCalculator';

const AccumulationChart = dynamic(
  () => import('./RetirementChart').then(m => m.AccumulationChart),
  { ssr: false }
);
const WithdrawalChart = dynamic(
  () => import('./RetirementChart').then(m => m.WithdrawalChart),
  { ssr: false }
);

/* ── Defaults ─────────────────────────────────────── */
const DEFAULTS: RetirementInputs = {
  currentAge:            30,
  retirementAge:         60,
  lifeExpectancy:        85,
  currentAnnualExpense:  600000,
  inflationRate:         6,
  preRetirementReturn:   12,
  postRetirementReturn:  7,
};

/* ── Slider config ────────────────────────────────── */
const SLIDERS = [
  { key: 'currentAge',            label: 'Current age',                  min: 18,    max: 65,       step: 1,      fmt: (v: number) => `${v} yrs` },
  { key: 'retirementAge',         label: 'Retirement age',               min: 40,    max: 75,       step: 1,      fmt: (v: number) => `${v} yrs` },
  { key: 'lifeExpectancy',        label: 'Life expectancy',              min: 60,    max: 100,      step: 1,      fmt: (v: number) => `${v} yrs` },
  { key: 'currentAnnualExpense',  label: 'Current annual expenses',      min: 60000, max: 10000000, step: 10000,  fmt: (v: number) => formatINR(v, true) },
  { key: 'inflationRate',         label: 'Inflation rate',               min: 1,     max: 15,       step: 0.5,    fmt: (v: number) => `${v}% p.a.` },
  { key: 'preRetirementReturn',   label: 'Pre-retirement return',        min: 1,     max: 25,       step: 0.5,    fmt: (v: number) => `${v}% p.a.` },
  { key: 'postRetirementReturn',  label: 'Post-retirement return',       min: 1,     max: 15,       step: 0.5,    fmt: (v: number) => `${v}% p.a.` },
] as const;

/* ── Icon SVGs (inline, no external deps) ────────── */
const Icon = {
  corpus:  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><rect x="1" y="8" width="4" height="7" rx="1" fill="currentColor"/><rect x="6" y="5" width="4" height="10" rx="1" fill="currentColor"/><rect x="11" y="2" width="4" height="13" rx="1" fill="currentColor"/></svg>,
  sip:     <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.5"/><path d="M8 5v3.5l2 1.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>,
  wealth:  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M2 12 L6 7 L9 9 L14 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/><polyline points="11,3 14,3 14,6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>,
};

export default function RetirementCalculator() {
  const uid = useId();
  const [inputs, setInputs] = useState<RetirementInputs>(DEFAULTS);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [chartPhase, setChartPhase] = useState<'accumulation' | 'withdrawal'>('accumulation');

  /* ── Derived ─────────────────────────────────────── */
  const result = useMemo(() => calculateRetirement(inputs), [inputs]);
  const accData = useMemo(
    () => getAccumulationPhase(inputs, result.retirementCorpus, result.requiredMonthlySIP),
    [inputs, result.retirementCorpus, result.requiredMonthlySIP]
  );
  const wdData = useMemo(
    () => getWithdrawalPhase(
      result.retirementCorpus,
      result.inflatedAnnualExpense,
      inputs.postRetirementReturn,
      inputs.retirementAge,
      result.retirementDuration
    ),
    [result, inputs]
  );

  /* ── Handlers ────────────────────────────────────── */
  const handleChange = useCallback(
    (key: keyof RetirementInputs, value: number) => {
      const next = { ...inputs, [key]: value };
      setInputs(next);
      const errs = validateRetirementInputs(next);
      setErrors(errs);
    },
    [inputs]
  );

  const investedPct = Math.round((result.totalInvestedViaSIP / result.retirementCorpus) * 100);
  const wealthPct   = 100 - investedPct;

  return (
    <>
      {/* ── Life Timeline ── */}
      <div className="timeline" role="img" aria-label={`Life timeline: Age ${inputs.currentAge} today, retire at ${inputs.retirementAge}, plan until ${inputs.lifeExpectancy}`}>
        <div className="tl-block">
          <div className="tl-age">{inputs.currentAge}</div>
          <div className="tl-lbl">Today</div>
          <div className="tl-span">Current age</div>
        </div>
        <div className="tl-block tl-accent">
          <div className="tl-age" style={{ color: 'var(--brand-blue)' }}>{inputs.retirementAge}</div>
          <div className="tl-lbl">Retirement</div>
          <div className="tl-span">{result.yearsToRetirement} yrs to go</div>
        </div>
        <div className="tl-block">
          <div className="tl-age" style={{ color: 'var(--brand-red)' }}>{inputs.lifeExpectancy}</div>
          <div className="tl-lbl">Life expectancy</div>
          <div className="tl-span">{result.retirementDuration} yrs retirement</div>
        </div>
      </div>

      {/* ── 3-Step explainer ── */}
      <div className="steps-row" role="list" aria-label="How the calculation works">
        {[
          {
            n: '1',
            label: 'Inflate expenses',
            sub: `₹${(inputs.currentAnnualExpense / 12).toLocaleString('en-IN', { maximumFractionDigits: 0 })}/mo today → ${formatINR(result.inflatedMonthlyExpense, true)}/mo at retirement`,
          },
          {
            n: '2',
            label: 'Calculate corpus',
            sub: `Annuity formula: ${result.retirementDuration} yrs × inflated expenses at ${inputs.postRetirementReturn}% post-retirement return`,
          },
          {
            n: '3',
            label: 'Find your SIP',
            sub: `Back-calculate SIP to accumulate the corpus in ${result.yearsToRetirement} yrs at ${inputs.preRetirementReturn}% p.a.`,
          },
        ].map(s => (
          <div className="step-block" key={s.n} role="listitem">
            <div className="step-num" aria-hidden="true">{s.n}</div>
            <div className="step-label">{s.label}</div>
            <div className="step-sub">{s.sub}</div>
          </div>
        ))}
      </div>

      {/* ── Main layout ── */}
      <div className="calc-grid">
        {/* Input panel */}
        <section className="card" aria-labelledby={`${uid}-inputs-title`}>
          <div className="card-title" id={`${uid}-inputs-title`}>
            Adjust your parameters
          </div>

          {SLIDERS.map(({ key, label, min, max, step, fmt }) => {
            const val = inputs[key as keyof RetirementInputs] as number;
            const errKey = key as keyof ValidationErrors;
            const hasError = !!errors[errKey];
            const sliderId = `${uid}-slider-${key}`;
            const numId    = `${uid}-num-${key}`;
            const errId    = `${uid}-err-${key}`;

            return (
              <div className={`field ${hasError ? 'field-has-error' : ''}`} key={key}>
                <div className="field-label">
                  <label htmlFor={sliderId} className="field-name">{label}</label>
                  <span className="field-val" aria-live="polite" aria-atomic="true">{fmt(val)}</span>
                </div>
                <input
                  id={sliderId}
                  type="range"
                  min={min}
                  max={max}
                  step={step}
                  value={val}
                  onChange={e => handleChange(key as keyof RetirementInputs, Number(e.target.value))}
                  aria-valuemin={min}
                  aria-valuemax={max}
                  aria-valuenow={val}
                  aria-valuetext={fmt(val)}
                  aria-describedby={hasError ? errId : undefined}
                />
                {/* Direct number input */}
                <div style={{ marginTop: '6px' }}>
                  <label htmlFor={numId} className="sr-only">{label} (enter value)</label>
                  <input
                    id={numId}
                    type="number"
                    className="num-input"
                    min={min}
                    max={max}
                    step={step}
                    value={val}
                    onChange={e => handleChange(key as keyof RetirementInputs, Number(e.target.value))}
                    aria-invalid={hasError}
                    aria-describedby={hasError ? errId : undefined}
                  />
                </div>
                {hasError && (
                  <div id={errId} className="field-error-msg" role="alert" aria-live="assertive">
                    <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" style={{ flexShrink: 0, marginTop: '1px' }}>
                      <circle cx="6" cy="6" r="5.5" stroke="#da3832" strokeWidth="1" fill="none"/>
                      <path d="M6 3.5v3M6 8.5v.5" stroke="#da3832" strokeWidth="1.2" strokeLinecap="round"/>
                    </svg>
                    {errors[errKey]}
                  </div>
                )}
              </div>
            );
          })}
        </section>

        {/* Results panel */}
        <div>
          {/* Hero result card */}
          <div className="results-hero fade-up fade-up-1" role="region" aria-label="Primary results" aria-live="polite" aria-atomic="true">
            <div className="rh-label">Required retirement corpus</div>
            <div className="rh-value">{formatINR(result.retirementCorpus, true)}</div>
            <div className="rh-sub">to fund {result.retirementDuration} years of retirement</div>
            <div className="rh-divider" />
            <div className="rh-row">
              <div>
                <div className="rh-item-val">{formatINR(result.requiredMonthlySIP, true)}</div>
                <div className="rh-item-lbl">Monthly SIP needed</div>
              </div>
              <div>
                <div className="rh-item-val">{formatINR(result.inflatedMonthlyExpense, true)}</div>
                <div className="rh-item-lbl">Monthly expense at retirement</div>
              </div>
            </div>
          </div>

          {/* 3 metric cards */}
          <div className="metrics-3 fade-up fade-up-2">
            <div className="mc">
              <div className="mc-top">
                <div className="mc-icon" style={{ background: 'var(--blue-50)', color: 'var(--brand-blue)' }}>{Icon.corpus}</div>
                <div className="mc-label">Total invested</div>
              </div>
              <div className="mc-value blue">{formatINR(result.totalInvestedViaSIP, true)}</div>
              <div className="mc-sub">over {result.yearsToRetirement} yrs via SIP</div>
            </div>
            <div className="mc">
              <div className="mc-top">
                <div className="mc-icon" style={{ background: 'var(--red-50)', color: 'var(--brand-red)' }}>{Icon.wealth}</div>
                <div className="mc-label">Wealth created</div>
              </div>
              <div className="mc-value red">{formatINR(Math.max(result.wealthCreated, 0), true)}</div>
              <div className="mc-sub">returns beyond invested amount</div>
            </div>
            <div className="mc">
              <div className="mc-top">
                <div className="mc-icon" style={{ background: 'var(--green-50)', color: 'var(--green)' }}>{Icon.sip}</div>
                <div className="mc-label">Corpus covers</div>
              </div>
              <div className="mc-value green">{result.retirementDuration} yrs</div>
              <div className="mc-sub">from age {inputs.retirementAge} to {inputs.lifeExpectancy}</div>
            </div>
          </div>

          {/* Breakdown bar */}
          <div className="card fade-up fade-up-3" style={{ marginBottom: '0' }}>
            <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '10px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Corpus breakdown
            </div>
            <div className="pbar-labels">
              <span>Your investment ({investedPct}%)</span>
              <span>Market returns ({wealthPct}%)</span>
            </div>
            <div className="pbar" role="img" aria-label={`${investedPct}% from your investment, ${wealthPct}% from market returns`}>
              <div className="pbar-a" style={{ flex: result.totalInvestedViaSIP }} />
              <div className="pbar-b" style={{ flex: Math.max(result.wealthCreated, 0) }} />
            </div>
            <div style={{ display: 'flex', gap: '1rem', marginTop: '8px', fontSize: '0.7rem', color: 'var(--text-hint)' }}>
              <span><span style={{ display: 'inline-block', width: 8, height: 8, borderRadius: 2, background: 'var(--brand-blue)', marginRight: 4 }}></span>Invested</span>
              <span><span style={{ display: 'inline-block', width: 8, height: 8, borderRadius: 2, background: 'var(--brand-red)', marginRight: 4 }}></span>Returns</span>
            </div>
          </div>
        </div>
      </div>

      {/* ── Chart ── */}
      <section className="card chart-card" aria-labelledby={`${uid}-chart-title`}>
        <div className="chart-header">
          <div>
            <div className="chart-title" id={`${uid}-chart-title`}>
              {chartPhase === 'accumulation' ? 'Corpus accumulation — building years' : 'Corpus withdrawal — retirement years'}
            </div>
            <div className="chart-sub">
              {chartPhase === 'accumulation'
                ? `Age ${inputs.currentAge} → ${inputs.retirementAge} · Dashed line = target corpus`
                : `Age ${inputs.retirementAge} → ${inputs.lifeExpectancy} · How long your money lasts`}
            </div>
          </div>
          <div className="legend" aria-label="Chart legend">
            {chartPhase === 'accumulation' ? (
              <>
                <span className="leg-item"><span className="leg-dot" style={{ background: '#224c87' }} aria-hidden="true"/>Corpus built</span>
                <span className="leg-item"><span className="leg-dot" style={{ background: '#da3832', opacity: 0.5 }} aria-hidden="true"/>Target</span>
              </>
            ) : (
              <span className="leg-item"><span className="leg-dot" style={{ background: '#224c87' }} aria-hidden="true"/>Corpus balance</span>
            )}
          </div>
        </div>

        <div className="phase-toggle" role="group" aria-label="Select chart phase">
          <button
            className={`phase-btn ${chartPhase === 'accumulation' ? 'active' : ''}`}
            onClick={() => setChartPhase('accumulation')}
            aria-pressed={chartPhase === 'accumulation'}
          >
            Building phase
          </button>
          <button
            className={`phase-btn ${chartPhase === 'withdrawal' ? 'active' : ''}`}
            onClick={() => setChartPhase('withdrawal')}
            aria-pressed={chartPhase === 'withdrawal'}
          >
            Retirement phase
          </button>
        </div>

        <div className="chart-canvas-wrap">
          {chartPhase === 'accumulation'
            ? <AccumulationChart data={accData} />
            : <WithdrawalChart data={wdData} retirementCorpus={result.retirementCorpus} />
          }
        </div>
      </section>

      {/* ── Assumptions box ── */}
      <section className="assumptions" aria-label="Current calculator assumptions">
        <div className="assum-title">Current assumptions (all user-editable above)</div>
        <div className="assum-grid">
          {[
            ['Inflation rate',          `${inputs.inflationRate}% p.a.`],
            ['Pre-retirement return',   `${inputs.preRetirementReturn}% p.a.`],
            ['Post-retirement return',  `${inputs.postRetirementReturn}% p.a.`],
            ['SIP frequency',           'Monthly (beginning of period)'],
            ['Tax impact',              'Not modelled'],
            ['Entry/exit load',         'Not applied'],
          ].map(([k, v]) => (
            <div className="assum-item" key={k}>
              <span className="assum-key">{k}</span>
              <span className="assum-val">{v}</span>
            </div>
          ))}
        </div>
      </section>

      {/* ── Education knowledge cards ── */}
      <section aria-labelledby={`${uid}-edu-title`}>
        <div className="section-head">
          <h2 id={`${uid}-edu-title`}>Understanding your retirement plan</h2>
          <p>Key concepts explained simply</p>
        </div>
        <div className="know-grid">
          {[
            {
              title: 'Why does inflation matter so much?',
              body: `At ${inputs.inflationRate}% inflation, prices double roughly every ${Math.round(72 / inputs.inflationRate)} years. A lifestyle costing ₹${(inputs.currentAnnualExpense / 12).toLocaleString('en-IN', { maximumFractionDigits: 0 })}/mo today will cost ${formatINR(result.inflatedMonthlyExpense, true)}/mo by the time you retire.`,
            },
            {
              title: 'What is the retirement corpus?',
              body: `It's the lump-sum you need at retirement that, invested at ${inputs.postRetirementReturn}% post-retirement return, generates enough monthly income to cover your inflated expenses for ${result.retirementDuration} years.`,
            },
            {
              title: 'The power of compounding',
              body: `By investing ${formatINR(result.requiredMonthlySIP, true)}/mo for ${result.yearsToRetirement} years, you put in ${formatINR(result.totalInvestedViaSIP, true)} but accumulate ${formatINR(result.retirementCorpus, true)} — because returns earn returns.`,
            },
            {
              title: 'Start early — it changes everything',
              body: `Each year you delay, your required SIP increases significantly. Starting 5 years earlier can reduce your monthly SIP requirement by 30–40%, thanks to the extended compounding runway.`,
            },
          ].map(k => (
            <article className="know-card" key={k.title}>
              <div className="know-title">{k.title}</div>
              <div className="know-body">{k.body}</div>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
