import {
  Printer,
  Gauge,
  FileCheck2,
  TriangleAlert,
  Ban,
  CalendarDays,
  ChartNoAxesCombined,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useWorkspace } from "@/features/calibration/context";
import { dateLabel } from "@/features/calibration/model";
import { PageHeading } from "@/components/shared/primitives";
import { ExportButton } from "@/components/shared/export-button";
import { inventoryReport, calibrationReport, monthlyReport } from "@/features/exports/reports";
export function Reports() {
  const { instruments, calibrations, today } = useWorkspace();
  const reports = [
    {
      title: "Inventário de instrumentos",
      text: "Cadastro técnico completo das quatro variáveis de processo.",
      icon: Gauge,
      report: inventoryReport(instruments, today),
    },
    {
      title: "Calibrações realizadas",
      text: "Execuções, responsáveis e resultados de avaliação.",
      icon: FileCheck2,
      report: calibrationReport(calibrations),
    },
    {
      title: "Calibrações vencidas",
      text: "Instrumentos com vencimento anterior à data atual.",
      icon: TriangleAlert,
      report: {
        ...inventoryReport(
          instruments.filter((i) => i.next_calibration && i.next_calibration < today),
          today,
        ),
        title: "Calibrações vencidas",
        filename: "calibracoes-vencidas",
        filters: "Vencimento anterior à data de referência",
      },
    },
    {
      title: "Instrumentos reprovados",
      text: "Instrumentos que exigem ajuste e nova avaliação.",
      icon: Ban,
      report: {
        ...inventoryReport(
          instruments.filter((i) => i.last_result === "Reprovado"),
          today,
        ),
        title: "Instrumentos reprovados",
        filename: "instrumentos-reprovados",
        filters: "Último resultado: Reprovado",
      },
    },
    {
      title: "Planejamento futuro",
      text: "Próximas calibrações em ordem de vencimento.",
      icon: CalendarDays,
      report: inventoryReport(
        instruments
          .filter((i) => i.next_calibration && i.next_calibration >= today)
          .sort((a, b) => (a.next_calibration ?? "").localeCompare(b.next_calibration ?? "")),
        today,
        true,
        "Vencimento na data de referência ou posterior; ordenado por vencimento",
      ),
    },
    {
      title: "Indicadores mensais",
      text: "Volume de execuções e resultados consolidados por mês.",
      icon: ChartNoAxesCombined,
      report: monthlyReport(calibrations),
    },
  ];
  return (
    <>
      <PageHeading
        title="Relatórios e histórico"
        subtitle="Informações consolidadas para decisões mais precisas."
      >
        <Button variant="outline" onClick={() => window.print()}>
          <Printer />
          Imprimir
        </Button>
      </PageHeading>
      <div className="report-grid">
        {reports.map((r) => (
          <article className="report-card" key={r.title}>
            <r.icon size={27} />
            <h2>{r.title}</h2>
            <p>{r.text}</p>
            <ExportButton report={r.report} />
          </article>
        ))}
      </div>
      <h2 className="form-section-title">
        Histórico de execuções · {calibrations.length} registros
      </h2>
      <div className="table-frame">
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Certificado</th>
                <th>TAG / KKS</th>
                <th>Variável</th>
                <th>Data</th>
                <th>Responsável</th>
                <th>Resultado</th>
              </tr>
            </thead>
            <tbody>
              {calibrations.map((c) => (
                <tr key={c.id}>
                  <td className="tag-name">{c.certificate_number}</td>
                  <td>{c.snapshot.tag}</td>
                  <td>{c.snapshot.variable}</td>
                  <td>{dateLabel(c.execution_date)}</td>
                  <td>{c.technician}</td>
                  <td>{c.result}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
