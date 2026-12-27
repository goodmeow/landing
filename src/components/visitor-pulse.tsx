import type { ReactNode } from "react";
import type {
  ChartFigureColumn,
  GroupedBarSeries,
  KpiItem,
} from "@goodmeow-prj/folio-ui-prj";

import {
  ChartFigure,
  GroupedBarChart,
  KpiStrip,
} from "@goodmeow-prj/folio-ui-prj";

const SNAPSHOT_WINDOW = "24 hours ending 2026-12-27 03:30 UTC";

const HOURS = [
  "00:00",
  "03:00",
  "06:00",
  "09:00",
  "12:00",
  "15:00",
  "18:00",
  "21:00",
] as const;

const HUMAN_BY_BUCKET = [22, 14, 8, 9, 36, 88, 17, 12];
const BOT_BY_BUCKET = [13, 221, 1, 1, 38, 37, 3, 2];

const VISITOR_SERIES: readonly GroupedBarSeries[] = [
  { id: "human", label: "Human", values: HUMAN_BY_BUCKET },
  { id: "bot", label: "Bot / scanner", values: BOT_BY_BUCKET, tone: "b" },
];

const VISITOR_KPIS: readonly KpiItem[] = [
  { label: "Requests (24h)", value: "522", delta: "101 client IPs" },
  { label: "Human requests", value: "206", delta: "80 non-bot IPs" },
  { label: "Bot / scanner", value: "316", delta: "60.5% of traffic" },
  { label: "Top human page", value: "/", delta: "107 page views" },
];

const VISITOR_TABLE: {
  columns: readonly ChartFigureColumn[];
  rows: readonly Record<string, string | number>[];
} = {
  columns: [
    { key: "hour", header: "UTC window" },
    { key: "human", header: "Human", align: "num" },
    { key: "bot", header: "Bot / scanner", align: "num" },
  ],
  rows: HOURS.map((hour, index) => ({
    hour,
    human: HUMAN_BY_BUCKET[index],
    bot: BOT_BY_BUCKET[index],
  })),
};

export function VisitorPulse(): ReactNode {
  return (
    <div className="gm-visitors">
      <div className="gm-visitor-kpis">
        <KpiStrip items={VISITOR_KPIS} />
      </div>
      <p className="gm-visitor-note">
        Snapshot window: {SNAPSHOT_WINDOW}. Chart uses 3-hour UTC buckets. Bot /
        scanner traffic is a server-side heuristic from user-agent and
        suspicious paths (.git, .svn, robots); no cookies or client scripts are
        used.
      </p>
    </div>
  );
}

export function VisitorChart(): ReactNode {
  return (
    <ChartFigure
      caption="Human vs bot/scanner requests by 3-hour UTC window"
      fig="Fig. 01"
      source="Source: www.goodmeow.my.id nginx access logs"
      table={VISITOR_TABLE}
    >
      <GroupedBarChart
        labels={HOURS}
        series={VISITOR_SERIES}
        title="Visitor requests by 3-hour window"
      />
    </ChartFigure>
  );
}
