import type { ReactNode } from "react";
import type {
  ChartFigureColumn,
  DataTableColumn,
  GroupedBarSeries,
  KpiItem,
} from "@goodmeow-prj/folio-ui-prj";

import {
  ChartFigure,
  DataTable,
  GroupedBarChart,
  KpiStrip,
} from "@goodmeow-prj/folio-ui-prj";

const SNAPSHOT_WINDOW = "24 hours ending 2026-12-27 03:30 UTC";

const HOURS = [
  "00:00",
  "02:00",
  "03:00",
  "04:00",
  "05:00",
  "06:00",
  "07:00",
  "09:00",
  "10:00",
  "11:00",
  "12:00",
  "13:00",
  "14:00",
  "15:00",
  "16:00",
  "17:00",
  "18:00",
  "19:00",
  "20:00",
  "21:00",
  "22:00",
  "23:00",
] as const;

const HUMAN_BY_HOUR = [
  19, 3, 12, 1, 1, 3, 5, 0, 1, 8, 5, 11, 20, 24, 58, 6, 14, 3, 0, 6, 2, 4,
];

const BOT_BY_HOUR = [
  0, 13, 221, 0, 0, 1, 0, 1, 0, 0, 10, 3, 25, 26, 11, 0, 1, 1, 1, 0, 2, 0,
];

const VISITOR_SERIES: readonly GroupedBarSeries[] = [
  { id: "human", label: "Human", values: HUMAN_BY_HOUR },
  { id: "bot", label: "Bot / scanner", values: BOT_BY_HOUR, tone: "b" },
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
    { key: "hour", header: "UTC hour" },
    { key: "human", header: "Human", align: "num" },
    { key: "bot", header: "Bot / scanner", align: "num" },
  ],
  rows: HOURS.map((hour, index) => ({
    hour,
    human: HUMAN_BY_HOUR[index],
    bot: BOT_BY_HOUR[index],
  })),
};

interface PathRow {
  path: string;
  human: number;
  bot: number;
  total: number;
}

const PATH_ROWS: readonly PathRow[] = [
  { path: "/", human: 107, bot: 28 },
  { path: "/assets/*", human: 31, bot: 0 },
  { path: "/.svn/*", human: 0, bot: 13 },
  { path: "/site.webmanifest", human: 9, bot: 1 },
  { path: "/favicon.ico", human: 9, bot: 0 },
  { path: "/robots.txt", human: 0, bot: 8 },
  { path: "/.git/*", human: 0, bot: 7 },
  { path: "/sitemap.xml", human: 2, bot: 3 },
].map((row) => ({ ...row, total: row.human + row.bot }));

const PATH_COLUMNS: readonly DataTableColumn<PathRow>[] = [
  {
    key: "path",
    header: "Path",
    sortable: true,
    sortValue: (row) => row.path,
    render: (row) => row.path,
  },
  {
    key: "human",
    header: "Human",
    align: "num",
    sortable: true,
    sortValue: (row) => row.human,
    render: (row) => row.human,
  },
  {
    key: "bot",
    header: "Bot / scanner",
    align: "num",
    sortable: true,
    sortValue: (row) => row.bot,
    render: (row) => row.bot,
  },
  {
    key: "total",
    header: "Total",
    align: "num",
    sortable: true,
    sortValue: (row) => row.total,
    render: (row) => row.total,
  },
];

export function VisitorPulse(): ReactNode {
  return (
    <div className="gm-visitors">
      <div className="gm-visitor-kpis">
        <KpiStrip items={VISITOR_KPIS} />
      </div>
      <p className="gm-visitor-note">
        Snapshot window: {SNAPSHOT_WINDOW}. Bot/scanner traffic is a server-side
        heuristic from user-agent and suspicious paths (.git, .svn, robots); no
        cookies or client scripts are used.
      </p>
    </div>
  );
}

export function VisitorChart(): ReactNode {
  return (
    <ChartFigure
      caption="Human vs bot/scanner requests by UTC hour"
      fig="Fig. 01"
      source="Source: www.goodmeow.my.id nginx access logs"
      table={VISITOR_TABLE}
    >
      <GroupedBarChart
        labels={HOURS}
        series={VISITOR_SERIES}
        title="Visitor requests by hour"
      />
    </ChartFigure>
  );
}

export function VisitorPathsTable(): ReactNode {
  return (
    <DataTable
      caption="Top request paths with human and bot/scanner split"
      columns={PATH_COLUMNS}
      rowKey={(row) => row.path}
      rows={PATH_ROWS}
    />
  );
}
