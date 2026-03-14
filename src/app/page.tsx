import RetirementCalculator from '@/components/RetirementCalculator';

export default function Home() {
  return (
    <div className="page-wrap">

      {/* ── Header ───────────────────────────────────── */}
      <header className="site-header" role="banner">
        <div className="container">
          <div className="header-inner">
            <div className="header-brand">
              <div className="header-accent" aria-hidden="true" />
              <div>
                <div className="header-name">FinCal Innovation</div>
                <div className="header-sub">Co-sponsored by HDFC Mutual Fund</div>
              </div>
            </div>
            <span className="header-pill" aria-label="Investor Education Initiative">
              Investor Education
            </span>
          </div>
        </div>
      </header>

      {/* ── Hero ─────────────────────────────────────── */}
      <div className="hero" role="banner" aria-label="Page hero">
        <div className="container hero-inner">
          <div className="hero-tag" aria-label="Initiative type">
            <span className="hero-dot" aria-hidden="true" />
            Retirement Planning Calculator
          </div>
          <h1 className="hero-title">
            Plan your <em>comfortable</em> retirement - without the jargon.
          </h1>
          <p className="hero-desc">
            This tool helps you understand how much you need to save today for a financially secure tomorrow.
            Move the sliders - watch the numbers respond in real time.
          </p>
          <div className="hero-stats" role="list" aria-label="Key highlights">
            <div role="listitem">
              <div className="hero-stat-val">3 steps</div>
              <div className="hero-stat-lbl">Simple formula</div>
            </div>
            <div role="listitem">
              <div className="hero-stat-val">100%</div>
              <div className="hero-stat-lbl">Editable inputs</div>
            </div>
            <div role="listitem">
              <div className="hero-stat-val">2 charts</div>
              <div className="hero-stat-lbl">Build & retire phases</div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Main ─────────────────────────────────────── */}
      <main id="main-content" tabIndex={-1}>
        <div className="container">

          {/* Education band */}
          <div className="edu-band" role="note" aria-label="Educational notice">
            <div className="edu-icon" aria-hidden="true">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M8 1L1 5l7 4 7-4-7-4z" fill="white"/>
                <path d="M1 10l7 4 7-4M1 7.5l7 4 7-4" stroke="white" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
              </svg>
            </div>
            <div>
              <div className="edu-title">Investor Education &amp; Awareness</div>
              <div className="edu-body">
                This calculator is an educational tool only. It uses standard financial formulas to help you
                understand how retirement planning works. All assumptions are illustrative - adjust them to
                match your personal situation. No real returns are promised or guaranteed.
              </div>
            </div>
          </div>

          {/* Calculator */}
          <RetirementCalculator />

          {/* Mandatory disclaimer */}
          <aside className="disclaimer" role="note" aria-label="Important disclaimer">
            <strong>Disclaimer:</strong>{' '}
            This tool has been designed for information purposes only. Actual results may vary
            depending on various factors involved in capital market. Investor should not consider
            above as a recommendation for any schemes of HDFC Mutual Fund. Past performance may
            or may not be sustained in future and is not a guarantee of any future returns.
          </aside>

        </div>
      </main>

      {/* ── Footer ───────────────────────────────────── */}
      <footer className="site-footer" role="contentinfo">
        <div className="container">
          <div className="footer-name">FinCal Innovation Hackathon · HDFC Mutual Fund</div>
          <div className="footer-sub">
            Built by Neermay Sawant &amp; Shrushti Nipane &nbsp;·&nbsp; Investor Education &amp; Awareness Initiative
          </div>
        </div>
      </footer>

    </div>
  );
}
