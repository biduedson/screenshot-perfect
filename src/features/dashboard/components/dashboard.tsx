import { useMemo } from "react";
import { Link } from "@tanstack/react-router";
import { CalendarDays, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useWorkspace } from "@/features/calibration/context";
import { getStatus } from "@/features/calibration/model";
import { PageHeading } from "@/components/shared/primitives";
import { ExportButton } from "@/components/shared/export-button";
import { dashboardReport } from "@/features/exports/reports";
import { CalibrationPerformanceChart, ComplianceCard } from "./dashboard-charts";
import { AttentionAlerts, UpcomingCalibrations } from "./dashboard-lists";
import { DashboardStats } from "./dashboard-stats";

export function Dashboard() {
  const { instruments, calibrations, today } = useWorkspace();
  const counts = {
    good: instruments.filter((instrument) => getStatus(instrument, today) === "Em dia").length,
    soon: instruments.filter(
      (instrument) => getStatus(instrument, today) === "Próximo do vencimento",
    ).length,
    overdue: instruments.filter((instrument) =>
      ["Vencido", "Reprovado"].includes(getStatus(instrument, today)),
    ).length,
    empty: instruments.filter((instrument) => getStatus(instrument, today) === "Sem calibração")
      .length,
  };
  const coverage = instruments.length
    ? Math.round(((counts.good + counts.soon) / instruments.length) * 100)
    : 0;

  const upcoming = [...instruments]
    .filter((instrument) => instrument.next_calibration)
    .sort((a, b) => (a.next_calibration ?? "").localeCompare(b.next_calibration ?? ""))
    .slice(0, 5);

  const alerts = [...instruments]
    .filter((instrument) =>
      ["Vencido", "Próximo do vencimento", "Reprovado"].includes(getStatus(instrument, today)),
    )
    .sort((a, b) => (a.next_calibration ?? "").localeCompare(b.next_calibration ?? ""))
    .slice(0, 3);

  const monthly = useMemo(() => {
    const end = new Date(today + "T12:00:00Z");
    return Array.from({ length: 6 }, (_, index) => {
      const date = new Date(Date.UTC(end.getUTCFullYear(), end.getUTCMonth() - 5 + index, 1));
      const key = date.toISOString().slice(0, 7);
      return {
        month: date
          .toLocaleDateString("pt-BR", { month: "short", timeZone: "UTC" })
          .replace(".", ""),
        total: calibrations.filter((calibration) => calibration.execution_date.startsWith(key))
          .length,
        approved: calibrations.filter(
          (calibration) =>
            calibration.execution_date.startsWith(key) && calibration.result === "Aprovado",
        ).length,
      };
    });
  }, [calibrations, today]);

  return (
    <>
      <PageHeading
        title="Visão geral"
        subtitle="Precisão em cada instrumento. Controle em cada calibração."
      >
        <span className="period-pill">
          <CalendarDays size={14} />{" "}
          {new Intl.DateTimeFormat("pt-BR", {
            month: "long",
            year: "numeric",
            timeZone: "UTC",
          }).format(new Date(today + "T12:00:00Z"))}
        </span>
        <ExportButton
          compact
          label="Exportar resumo"
          report={dashboardReport(instruments, calibrations, today)}
        />
        <Button asChild>
          <Link to="/calibracoes">
            <Plus />
            Nova calibração
          </Link>
        </Button>
      </PageHeading>

      <DashboardStats instrumentCount={instruments.length} counts={counts} />
      <div className="dashboard-middle">
        <CalibrationPerformanceChart monthly={monthly} calibrationCount={calibrations.length} />
        <ComplianceCard counts={counts} coverage={coverage} instrumentCount={instruments.length} />
      </div>
      <div className="bottom-grid">
        <UpcomingCalibrations instruments={upcoming} />
        <AttentionAlerts
          instruments={alerts}
          today={today}
          alertCount={counts.overdue + counts.soon}
        />
      </div>
    </>
  );
}
