import { ArrowUpRight, CheckCheck, Clock3, Gauge, TriangleAlert } from "lucide-react";

export type DashboardCounts = {
  good: number;
  soon: number;
  overdue: number;
  empty: number;
};

export function DashboardStats({
  instrumentCount,
  counts,
}: {
  instrumentCount: number;
  counts: DashboardCounts;
}) {
  const cards = [
    {
      label: "Total de instrumentos",
      value: instrumentCount,
      icon: Gauge,
      tone: "",
      foot: "Instrumentos no seu inventário",
    },
    {
      label: "Calibrações em dia",
      value: counts.good,
      icon: CheckCheck,
      tone: "success",
      foot: `${instrumentCount ? Math.round((counts.good / instrumentCount) * 100) : 0}% do total de instrumentos`,
    },
    {
      label: "Próximos do vencimento",
      value: counts.soon,
      icon: Clock3,
      tone: "warning",
      foot: "Vencimento nos próximos 30 dias",
    },
    {
      label: "Calibrações vencidas",
      value: counts.overdue,
      icon: TriangleAlert,
      tone: "danger",
      foot: "Instrumentos que exigem atenção",
    },
  ];

  return (
    <div className="stats-grid">
      {cards.map((card) => (
        <div className="stat-card" key={card.label}>
          <div className="stat-top">
            <span className="stat-label">{card.label}</span>
            <span className={`stat-icon ${card.tone}`}>
              <card.icon size={17} />
            </span>
          </div>
          <div className="stat-value">{String(card.value).padStart(2, "0")}</div>
          <div className="stat-foot">
            <span
              className={
                card.tone === "success"
                  ? "text-success"
                  : card.tone === "warning"
                    ? "text-warning"
                    : card.tone === "danger"
                      ? "text-danger"
                      : ""
              }
            >
              {card.tone === "success" ? <ArrowUpRight /> : <card.icon />}
            </span>
            {card.foot}
          </div>
        </div>
      ))}
    </div>
  );
}
