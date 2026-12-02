import {
  Download,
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
import { getStatus, dateLabel } from "@/features/calibration/model";
import { PageHeading, downloadCSV } from "@/components/shared/primitives";
export function Reports() {
  const { instruments, calibrations, today } = useWorkspace();
  const reports = [
    {
      title: "Inventário de instrumentos",
      text: "Cadastro técnico completo das quatro variáveis de processo.",
      icon: Gauge,
      action: () =>
        downloadCSV(
          "inventario.csv",
          [
            "TAG",
            "Descrição",
            "Fabricante",
            "Modelo",
            "Série",
            "Área",
            "Variável",
            "Faixa inicial",
            "Faixa final",
            "Unidade",
            "Sinal",
            "Tolerância %",
            "Periodicidade meses",
            "Situação",
          ],
          instruments.map((i) => [
            i.tag,
            i.description,
            i.manufacturer,
            i.model,
            i.serial_number,
            i.area,
            i.variable,
            i.range_min,
            i.range_max,
            i.unit,
            i.output_signal,
            i.tolerance,
            i.frequency_months,
            getStatus(i, today),
          ]),
        ),
    },
    {
      title: "Calibrações realizadas",
      text: "Execuções, responsáveis e resultados de avaliação.",
      icon: FileCheck2,
      action: () =>
        downloadCSV(
          "calibracoes-realizadas.csv",
          ["Certificado", "TAG", "Data", "Executante", "Empresa", "Padrão", "Resultado"],
          calibrations.map((c) => [
            c.certificate_number,
            c.snapshot.tag,
            c.execution_date,
            c.technician,
            c.company,
            c.standard,
            c.result,
          ]),
        ),
    },
    {
      title: "Calibrações vencidas",
      text: "Instrumentos com vencimento anterior à data atual.",
      icon: TriangleAlert,
      action: () =>
        downloadCSV(
          "calibracoes-vencidas.csv",
          ["TAG", "Área", "Variável", "Vencimento"],
          instruments
            .filter((i) => i.next_calibration && i.next_calibration < today)
            .map((i) => [i.tag, i.area, i.variable, i.next_calibration]),
        ),
    },
    {
      title: "Instrumentos reprovados",
      text: "Instrumentos que exigem ajuste e nova avaliação.",
      icon: Ban,
      action: () =>
        downloadCSV(
          "instrumentos-reprovados.csv",
          ["TAG", "Área", "Variável", "Resultado"],
          instruments
            .filter((i) => i.last_result === "Reprovado")
            .map((i) => [i.tag, i.area, i.variable, i.last_result]),
        ),
    },
    {
      title: "Planejamento futuro",
      text: "Próximas calibrações em ordem de vencimento.",
      icon: CalendarDays,
      action: () =>
        downloadCSV(
          "planejamento-futuro.csv",
          ["TAG", "Área", "Data prevista", "Responsável"],
          instruments
            .filter((i) => i.next_calibration && i.next_calibration >= today)
            .sort((a, b) => (a.next_calibration ?? "").localeCompare(b.next_calibration ?? ""))
            .map((i) => [i.tag, i.area, i.next_calibration, i.technician]),
        ),
    },
    {
      title: "Indicadores mensais",
      text: "Volume de execuções e resultados consolidados por mês.",
      icon: ChartNoAxesCombined,
      action: () => {
        const months = [...new Set(calibrations.map((c) => c.execution_date.slice(0, 7)))].sort();
        downloadCSV(
          "indicadores-mensais.csv",
          ["Mês", "Realizadas", "Aprovadas", "Reprovadas"],
          months.map((m) => [
            m,
            calibrations.filter((c) => c.execution_date.startsWith(m)).length,
            calibrations.filter((c) => c.execution_date.startsWith(m) && c.result === "Aprovado")
              .length,
            calibrations.filter((c) => c.execution_date.startsWith(m) && c.result === "Reprovado")
              .length,
          ]),
        );
      },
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
            <Button variant="outline" size="sm" onClick={r.action}>
              <Download />
              Exportar CSV
            </Button>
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
