import { getStatus, evaluatePoint, type Instrument, type Calibration } from "@/features/calibration/model";
import type { ExportColumn, ExportReport, ExportSection } from "./model";
const columns = (labels: string[]): ExportColumn[] => labels.map((label) => ({ label }));
const date = (label: string): ExportColumn => ({ label, kind: "date" });
const number = (label: string): ExportColumn => ({ label, kind: "number" });

export function inventoryReport(instruments: Instrument[], today: string, planning = false, filters = "Todos os instrumentos"): ExportReport {
  return {
    title: planning ? "Planejamento de calibrações" : "Inventário de instrumentos",
    filename: planning ? "planejamento-calibracoes" : "inventario-instrumentos",
    description: planning ? "Programação, responsáveis e situação dos instrumentos na data de referência." : "Cadastro técnico, faixas de medição, tolerâncias e histórico de validade dos instrumentos.",
    filters,
    summary: [
      { label: "Instrumentos", value: instruments.length },
      { label: "Em dia", value: instruments.filter((i) => getStatus(i, today) === "Em dia").length },
      { label: "A vencer", value: instruments.filter((i) => getStatus(i, today) === "Próximo do vencimento").length },
      { label: "Vencidos", value: instruments.filter((i) => getStatus(i, today) === "Vencido").length },
      { label: "Reprovados", value: instruments.filter((i) => i.last_result === "Reprovado").length },
    ],
    sections: [
      {
        title: planning ? "Agenda e responsáveis" : "Identificação e validade",
        columns: [...columns(["TAG / KKS", "Descrição", "Área / localização", "Variável"]), date("Última calibração"), date("Próxima calibração"), ...columns(["Responsável", "Situação"])],
        rows: instruments.map((i) => [i.tag, i.description, [i.area, i.location].filter(Boolean).join(" / "), i.variable, i.last_calibration, i.next_calibration, i.technician, getStatus(i, today)]),
      },
      {
        title: "Especificações técnicas",
        columns: [...columns(["TAG / KKS", "Fabricante", "Modelo", "Número de série"]), number("Faixa inicial"), number("Faixa final"), ...columns(["Unidade", "Sinal de saída"]), number("Tolerância (% span)"), number("Periodicidade (meses)")],
        rows: instruments.map((i) => [i.tag, i.manufacturer, i.model, i.serial_number, i.range_min, i.range_max, i.unit, i.output_signal, i.tolerance, i.frequency_months]),
        note: "Especificações do cadastro atual. Os certificados preservam os dados técnicos vigentes na execução de cada calibração.",
      },
    ],
  };
}

export function calibrationReport(calibrations: Calibration[]): ExportReport {
  return {
    title: "Calibrações realizadas", filename: "calibracoes-realizadas",
    description: "Histórico de execuções com identificação, rastreabilidade, condições ambientais e medições As Found / As Left.",
    summary: [
      { label: "Execuções", value: calibrations.length },
      { label: "Aprovadas", value: calibrations.filter((c) => c.result === "Aprovado").length },
      { label: "Reprovadas", value: calibrations.filter((c) => c.result === "Reprovado").length },
      { label: "Medições", value: calibrations.reduce((total, c) => total + c.points.length, 0) },
    ],
    sections: [
      {
        title: "Execuções e resultados",
        columns: [...columns(["Certificado", "TAG / KKS", "Variável"]), date("Data de execução"), ...columns(["Executante", "Empresa", "Cliente", "Resultado"]), number("Máx. |erro| + U (% span)")],
        rows: calibrations.map((c) => [c.certificate_number, c.snapshot.tag, c.snapshot.variable, c.execution_date, c.technician, c.company, c.client, c.result, c.max_error]),
        note: "Resultado final armazenado na calibração. Critério: |erro| + U ≤ tolerância sobre o span; As Left, quando registrado, define a decisão final.",
      },
      {
        title: "Rastreabilidade e condições",
        columns: columns(["Certificado", "Padrão utilizado", "Rastreabilidade", "Procedimento", "Temperatura ambiente", "Umidade", "Observações"]),
        rows: calibrations.map((c) => [c.certificate_number, c.standard, c.traceability, c.procedure, c.ambient_temperature, c.humidity, c.observations]),
      },
      {
        title: "Dados técnicos históricos",
        columns: [...columns(["Certificado", "TAG / KKS", "Fabricante / modelo", "Série"]), number("Faixa inicial"), number("Faixa final"), ...columns(["Unidade", "Sinal"]), number("Tolerância (% span)")],
        rows: calibrations.map((c) => [c.certificate_number, c.snapshot.tag, `${c.snapshot.manufacturer} / ${c.snapshot.model}`, c.snapshot.serial_number, c.snapshot.range_min, c.snapshot.range_max, c.snapshot.unit, c.snapshot.output_signal, c.snapshot.tolerance]),
        note: "Snapshots independentes do cadastro atual; alterações posteriores no instrumento não modificam estes dados.",
      },
      {
        title: "Medições detalhadas",
        columns: [...columns(["Certificado", "Fase", "Ciclo", "Unidade"]), number("Referência"), number("Indicação"), number("Erro"), number("Incerteza U"), number("|erro| + U (% span)"), number("Sinal (mA)")],
        rows: calibrations.flatMap((c) => c.points.map((p) => {
          const evaluation = evaluatePoint(p, c.snapshot);
          return [c.certificate_number, p.phase, p.cycle, c.snapshot.unit, p.reference, p.indicated, evaluation?.error ?? null, p.uncertainty, evaluation?.guard ?? null, p.signal];
        })),
        note: "Erro e índice de avaliação calculados com a faixa e tolerância históricas. U está na unidade do instrumento; valores ausentes permanecem sem informação.",
      },
    ],
  };
}

export function monthlyReport(calibrations: Calibration[]): ExportReport {
  const months = [...new Set(calibrations.map((c) => c.execution_date.slice(0, 7)))].sort();
  const section: ExportSection = {
    title: "Consolidação mensal",
    columns: [ ...columns(["Mês (AAAA-MM)"]), number("Realizadas"), number("Aprovadas"), number("Reprovadas"), number("Aprovação (%)") ],
    rows: months.map((month) => {
      const executions = calibrations.filter((c) => c.execution_date.startsWith(month));
      const approved = executions.filter((c) => c.result === "Aprovado").length;
      return [month, executions.length, approved, executions.filter((c) => c.result === "Reprovado").length, executions.length ? approved / executions.length * 100 : 0];
    }),
  };
  return {
    title: "Indicadores mensais", filename: "indicadores-mensais", description: "Volume de execuções e distribuição dos resultados por mês de execução.",
    summary: [{ label: "Meses", value: months.length }, { label: "Execuções", value: calibrations.length }], sections: [section],
  };
}

export function dashboardReport(instruments: Instrument[], calibrations: Calibration[], today: string): ExportReport {
  const inventory = inventoryReport(instruments, today);
  const indicators = [
    { label: "Total de instrumentos", value: instruments.length },
    { label: "Em dia", value: instruments.filter((i) => getStatus(i, today) === "Em dia").length },
    { label: "A vencer", value: instruments.filter((i) => getStatus(i, today) === "Próximo do vencimento").length },
    { label: "Vencidos e reprovados", value: instruments.filter((i) => ["Vencido", "Reprovado"].includes(getStatus(i, today))).length },
    { label: "Sem calibração", value: instruments.filter((i) => getStatus(i, today) === "Sem calibração").length },
  ];
  return {
    title: "Resumo gerencial", filename: "resumo-gerencial", description: "Visão consolidada da situação dos instrumentos e dos resultados de calibração.",
    summary: indicators,
    sections: [{ title: "Indicadores do inventário", columns: [...columns(["Indicador"]), number("Quantidade")], rows: indicators.map((item) => [item.label, item.value]) }, ...monthlyReport(calibrations).sections, ...inventory.sections],
  };
}