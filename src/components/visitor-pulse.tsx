import type { ReactNode } from "react";
import type {
  ChartFigureColumn,
  GroupedBarSeries,
  KpiItem,
} from "@goodmeow-prj/folio-ui-prj";

import { useEffect, useState } from "react";
import {
  ChartFigure,
  GroupedBarChart,
  KpiStrip,
} from "@goodmeow-prj/folio-ui-prj";

interface DailyMetric {
  date: string;
  human: number;
  bot: number;
  humanIps: number;
  botIps: number;
}

interface VisitorMetrics {
  generatedAt?: string;
  source: string;
  days: readonly DailyMetric[];
}

const SOURCE = "www.goodmeow.my.id nginx access logs";

const FALLBACK_METRICS: VisitorMetrics = {
  source: SOURCE,
  days: [
    { date: "2026-12-26", human: 180, bot: 303, humanIps: 77, botIps: 27 },
    { date: "2026-12-27", human: 29, bot: 14, humanIps: 6, botIps: 3 },
  ],
};

const MONTH_LABELS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

function formatDay(date: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);

  if (!match) return date;
  const month = MONTH_LABELS[Number(match[2]) - 1] ?? match[2];

  return `${month} ${Number(match[3])}`;
}

function normalizeMetrics(value: unknown): VisitorMetrics | null {
  if (typeof value !== "object" || value === null) return null;
  const raw = value as {
    generatedAt?: unknown;
    source?: unknown;
    days?: unknown;
  };

  if (!Array.isArray(raw.days)) return null;
  const days: DailyMetric[] = [];

  for (const entry of raw.days) {
    if (typeof entry !== "object" || entry === null) continue;
    const row = entry as Record<string, unknown>;

    if (typeof row.date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(row.date)) {
      continue;
    }
    const toCount = (input: unknown) => {
      const value = Number(input);

      return Number.isFinite(value) && value >= 0 ? Math.floor(value) : 0;
    };

    days.push({
      date: row.date,
      human: toCount(row.human),
      bot: toCount(row.bot),
      humanIps: toCount(row.humanIps),
      botIps: toCount(row.botIps),
    });
  }
  if (days.length === 0) return null;
  days.sort((a, b) => a.date.localeCompare(b.date));

  return {
    generatedAt:
      typeof raw.generatedAt === "string" ? raw.generatedAt : undefined,
    source: typeof raw.source === "string" && raw.source ? raw.source : SOURCE,
    days,
  };
}

function sum(days: readonly DailyMetric[], key: "human" | "bot"): number {
  return days.reduce((total, day) => total + day[key], 0);
}

export function VisitorPulse(): ReactNode {
  const [metrics, setMetrics] = useState<VisitorMetrics>(FALLBACK_METRICS);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        const response = await fetch("/visitor-metrics.json", {
          cache: "no-store",
          signal: controller.signal,
        });

        if (!response.ok) return;
        const next = normalizeMetrics(await response.json());

        if (next) setMetrics(next);
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }
      }
    }

    void load();

    return () => controller.abort();
  }, []);

  const days = metrics.days.slice(-7);
  const humanTotal = sum(days, "human");
  const botTotal = sum(days, "bot");
  const total = humanTotal + botTotal;
  const latest = days.at(-1);
  const share = (value: number) =>
    total > 0 ? `${Math.round((value / total) * 1000) / 10}%` : "0%";

  const kpis: readonly KpiItem[] = [
    {
      label: "Requests",
      value: total.toLocaleString("en-US"),
      delta: `${days.length} day${days.length === 1 ? "" : "s"} tracked`,
    },
    {
      label: "Human requests",
      value: humanTotal.toLocaleString("en-US"),
      delta: `${share(humanTotal)} of traffic`,
    },
    {
      label: "Bot / scanner",
      value: botTotal.toLocaleString("en-US"),
      delta: `${share(botTotal)} of traffic`,
    },
    {
      label: "Latest day",
      value: latest ? (latest.human + latest.bot).toLocaleString("en-US") : "0",
      delta: latest ? formatDay(latest.date) : "no data",
    },
  ];

  const labels = days.map((day) => formatDay(day.date));
  const series: readonly GroupedBarSeries[] = [
    { id: "human", label: "Human", values: days.map((day) => day.human) },
    {
      id: "bot",
      label: "Bot / scanner",
      values: days.map((day) => day.bot),
      tone: "b",
    },
  ];

  const table: {
    columns: readonly ChartFigureColumn[];
    rows: readonly Record<string, string | number>[];
  } = {
    columns: [
      { key: "date", header: "Date" },
      { key: "human", header: "Human", align: "num" },
      { key: "bot", header: "Bot / scanner", align: "num" },
      { key: "total", header: "Total", align: "num" },
    ],
    rows: days.map((day) => ({
      date: formatDay(day.date),
      human: day.human,
      bot: day.bot,
      total: day.human + day.bot,
    })),
  };

  const updatedLabel = metrics.generatedAt
    ? `updated ${metrics.generatedAt}`
    : "refreshed hourly";

  return (
    <div className="gm-visitors">
      <div className="gm-visitor-kpis">
        <KpiStrip items={kpis} />
      </div>
      <ChartFigure
        caption="Daily human vs bot/scanner requests"
        fig="Fig. 01"
        source={`Source: ${metrics.source}`}
        table={table}
      >
        <GroupedBarChart
          labels={labels}
          series={series}
          title="Daily visitor requests"
        />
      </ChartFigure>
      <p className="gm-visitor-note">
        Daily totals from server-side access logs ({updatedLabel}); the file is
        refreshed hourly on this host. Bot/scanner traffic is a heuristic from
        user-agent and suspicious paths (.git, .svn, robots); no cookies or
        client scripts are used.
      </p>
    </div>
  );
}
