# Retirement Planning Calculator — FinCal Innovation Hackathon
> Co-Sponsored by HDFC Mutual Fund
> **Authors:** Neermay Sawant & Shrushti Nipane

---

## Overview

An engaging, educational Retirement Planning Calculator built for the **FinCal Innovation Hackathon**.
Positioned as an **Investor Education & Awareness** initiative — it makes mutual fund concepts
accessible without a boring UI or sales pitch.

---

## Tech Stack

| Requirement     | Implementation     |
|----------------|--------------------|
| Next.js         | 15.5.9             |
| Node.js         | ≥ 22.11.0          |
| npm             | ≥ 10.9.0           |
| PHP             | 8.1 (Drupal-ready) |
| MySQL           | Compatible via API layer |
| Drupal          | 10.5.6 (headless CMS integration ready) |
| TypeScript      | 5.x                |
| Charting        | Chart.js 4.4.1     |
| Fonts           | DM Serif Display + Montserrat |

---

## Quick Start

```bash
npm install
npm run dev       # Development at http://localhost:3000
npm run build     # Production build
npm start         # Production server
```

---

## Project Structure

```
src/
├── app/
│   ├── layout.tsx              # Root layout — metadata, fonts, skip link, viewport
│   ├── page.tsx                # Server component — hero, header, footer, CMS-friendly
│   └── globals.css             # Full design system — brand tokens, WCAG AA, animations
├── components/
│   ├── RetirementCalculator.tsx # Main client component — all inputs, results, education
│   └── RetirementChart.tsx     # Chart.js charts — accumulation & withdrawal phases
└── lib/
    └── retirementCalculator.ts  # Pure financial logic — all 3 spec steps, validation
```

---

## Formula Implementation (per spec)

### Step 1 — Inflate Annual Expenses
```
Retirement Expense = Current Expense × (1 + Inflation rate)^(Years to Retirement)
```

### Step 2 — Calculate Retirement Corpus (PV of Annuity)
```
Corpus = Annual Expense × [(1 − (1 + r)^−t) ÷ r]
  r = post-retirement annual return
  t = retirement duration (life expectancy − retirement age)
```

### Step 3 — Required Monthly SIP
```
Monthly rate: rm = pre-retirement return ÷ 12
Total months: n  = years to retirement × 12
SIP = Corpus × rm ÷ [((1 + rm)^n − 1) × (1 + rm)]
```

All logic is in `src/lib/retirementCalculator.ts` — pure TypeScript, zero UI deps, fully testable.

---

## Accessibility — WCAG 2.1 AA Compliance

| Requirement              | Implementation                                              |
|--------------------------|-------------------------------------------------------------|
| Skip navigation link     | `.skip-link` — visible on focus, top of `<body>`           |
| Semantic HTML            | `<header>`, `<main>`, `<footer>`, `<section>`, `<article>`, `<aside>`, `<nav>` |
| Screen reader compat     | `aria-live="polite"` on all result regions                 |
| ARIA roles               | `role="region"`, `role="note"`, `role="list"`, `role="img"` |
| Keyboard navigation      | Full tab order, no focus traps                             |
| Colour contrast          | All text ≥ 4.5:1 against backgrounds (tested)             |
| Accessible form labels   | `<label htmlFor>` on every input, `aria-labelledby` on groups |
| Error state accessibility| `aria-invalid`, `aria-describedby`, `role="alert"` on errors |
| Logical tab order        | DOM order = visual order; no `tabindex > 0`                |
| Slider accessibility     | `aria-valuemin/max/now/valuetext` on all `<input type="range">` |
| Focus ring               | 3px brand-blue ring on all interactive elements            |

---

## Brand Guidelines Applied

| Token     | Value      | Usage                          |
|-----------|------------|--------------------------------|
| Blue      | `#224c87`  | Primary brand, sliders, CTAs   |
| Red       | `#da3832`  | Accent, returns, disclaimer    |
| Grey      | `#919090`  | Muted text, borders            |
| Font 1    | DM Serif Display | Hero headline, result values |
| Font 2    | Montserrat | Body, labels, numbers          |
| Fallbacks | Arial, Verdana | Per HDFC brand spec         |

No growth arrows, currency imagery, or exaggerated visual metaphors.

---

## Responsiveness

| Breakpoint  | Behaviour                                          |
|-------------|---------------------------------------------------|
| Desktop     | 2-column calc grid, 3-column metrics, full hero   |
| Tablet      | 2-column collapses at 680px                       |
| Mobile      | Single column, stacked timeline, touch sliders    |

Touch-friendly: all interactive targets ≥ 44×44px (WCAG 2.5.5).

---

## Compliance Checklist

- [x] Mandatory disclaimer present and prominent
- [x] No guarantee/prediction language
- [x] All assumptions clearly disclosed and user-editable
- [x] Illustrative-only framing throughout
- [x] No scheme-specific recommendations
- [x] Investor Education positioning

---

## Drupal / CMS Integration Notes

The app is built as a Next.js headless frontend. To integrate with Drupal 10:
- Expose calculator config (default values, limits) via Drupal JSON:API
- Use `getServerSideProps` or `fetch` in `page.tsx` to pull CMS content
- Disclaimer text can be managed via a Drupal text field
- No PHP changes needed — Node.js backend handles all calculation logic

---

## Intellectual Property

Submitted under FinCal Innovation Hackathon terms.
HDFC AMC retains ownership of all calculators and code per competition rules.
