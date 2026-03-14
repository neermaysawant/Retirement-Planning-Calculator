'use client';

import { useEffect, useRef } from 'react';
import type { YearlyAccumulation, WithdrawalPhase } from '@/lib/retirementCalculator';

interface AccumulationChartProps {
  data: YearlyAccumulation[];
}

interface WithdrawalChartProps {
  data: WithdrawalPhase[];
  retirementCorpus: number;
}

type ChartInstance = import('chart.js').Chart;

// FIXED: use chart.js/auto so everything registers automatically
async function loadChart() {
  const { Chart } = await import('chart.js/auto');
  return Chart;
}

const TICK_CB = (v: number) => {
  if (v >= 1_00_00_000) return `₹${(v / 1_00_00_000).toFixed(1)}Cr`;
  if (v >= 1_00_000) return `₹${(v / 1_00_000).toFixed(0)}L`;
  if (v >= 1_000) return `₹${(v / 1_000).toFixed(0)}K`;
  return `₹${v}`;
};

const TOOLTIP_FMT = (raw: unknown) =>
  '₹' + Math.round(Number(raw)).toLocaleString('en-IN');

const BASE_OPTIONS = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false },
    tooltip: {
      backgroundColor: 'rgba(17,24,39,0.92)',
      padding: 10,
      titleFont: { family: 'Montserrat', size: 12, weight: 'bold' as const },
      bodyFont: { family: 'Montserrat', size: 12 },
    },
  },
  scales: {
    x: {
      grid: { display: false },
      ticks: {
        font: { size: 9, family: 'Montserrat' },
        color: '#9ca3af',
        maxRotation: 45,
        autoSkip: true,
      },
    },
    y: {
      grid: { color: 'rgba(0,0,0,0.05)' },
      ticks: {
        font: { size: 9, family: 'Montserrat' },
        color: '#9ca3af',
        callback: (v: unknown) => TICK_CB(Number(v)),
      },
    },
  },
  animation: { duration: 450, easing: 'easeInOutQuart' as const },
};

export function AccumulationChart({ data }: AccumulationChartProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const chart = useRef<ChartInstance | null>(null);

  useEffect(() => {
    let alive = true;

    loadChart().then(ChartJS => {
      if (!alive || !ref.current) return;

      chart.current?.destroy();

      const labels = data.map(d => `Age ${d.age}`);
      const built = data.map(d => d.corpusBuilt);
      const target = data.map(d => d.targetCorpus);

      chart.current = new ChartJS(ref.current, {
        type: 'bar',
        data: {
          labels,
          datasets: [
            {
              label: 'Corpus built',
              data: built,
              backgroundColor: '#224c87',
              borderRadius: 3,
              order: 2,
            },
            {
              label: 'Target corpus',
              data: target,
              type: 'line',
              borderColor: '#da3832',
              borderWidth: 2,
              borderDash: [5, 4],
              pointRadius: 0,
              fill: false,
              tension: 0,
              order: 1,
            },
          ],
        },
        options: {
          ...BASE_OPTIONS,
          plugins: {
            ...BASE_OPTIONS.plugins,
            tooltip: {
              ...BASE_OPTIONS.plugins.tooltip,
              callbacks: {
                label: ctx => ` ${ctx.dataset.label}: ${TOOLTIP_FMT(ctx.raw)}`,
              },
            },
          },
        },
      });
    });

    return () => {
      alive = false;
      chart.current?.destroy();
    };
  }, [data]);

  return (
    <div
      style={{ position: 'relative', height: '240px' }}
      role="img"
      aria-label="Bar chart showing year-wise corpus accumulation against target retirement corpus"
    >
      <canvas ref={ref} id="accChart" />
    </div>
  );
}

export function WithdrawalChart({ data, retirementCorpus }: WithdrawalChartProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const chart = useRef<ChartInstance | null>(null);

  useEffect(() => {
    let alive = true;

    loadChart().then(ChartJS => {
      if (!alive || !ref.current) return;

      chart.current?.destroy();

      const labels = data.map(d => `Age ${d.age}`);
      const balances = data.map(d => d.corpusBalance);

      chart.current = new ChartJS(ref.current, {
        type: 'line',
        data: {
          labels,
          datasets: [
            {
              label: 'Corpus balance',
              data: balances,
              borderColor: '#224c87',
              backgroundColor: 'rgba(34,76,135,0.08)',
              borderWidth: 2.5,
              fill: true,
              tension: 0.35,
              pointRadius: 0,
              pointHoverRadius: 5,
            },
          ],
        },
        options: {
          ...BASE_OPTIONS,
          plugins: {
            ...BASE_OPTIONS.plugins,
            tooltip: {
              ...BASE_OPTIONS.plugins.tooltip,
              callbacks: {
                label: ctx => ` Corpus balance: ${TOOLTIP_FMT(ctx.raw)}`,
                title: ctx =>
                  `${ctx[0].label} — Year ${ctx[0].dataIndex + 1} of retirement`,
              },
            },
          },
          scales: {
            ...BASE_OPTIONS.scales,
            y: {
              ...BASE_OPTIONS.scales.y,
              min: 0,
              suggestedMax: retirementCorpus * 1.05,
            },
          },
        },
      });
    });

    return () => {
      alive = false;
      chart.current?.destroy();
    };
  }, [data, retirementCorpus]);

  return (
    <div
      style={{ position: 'relative', height: '240px' }}
      role="img"
      aria-label="Line chart showing corpus balance depleting over retirement years"
    >
      <canvas ref={ref} id="wdChart" />
    </div>
  );
}