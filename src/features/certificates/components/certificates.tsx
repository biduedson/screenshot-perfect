import { useState } from "react";
import { Link, useSearch } from "@tanstack/react-router";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import { Printer, FileCheck2, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useWorkspace } from "@/features/calibration/context";
import { dateLabel, evaluatePoint, addMonths } from "@/features/calibration/model";
import { PageHeading, EmptyState } from "@/components/shared/primitives";
import { BrandMark } from "@/components/layout/brand-mark";
import { ExportButton } from "@/components/shared/export-button";
import { calibrationReport } from "@/features/exports/reports";
export function Certificates() {
  const { calibrations, demo } = useWorkspace();
  const search = useSearch({ strict: false }) as { id?: string };
  const [id, setId] = useState(search.id ?? "");
  const c = calibrations.find((c) => c.id === id);
  const phase = c?.points.some((p) => p.phase === "As Left") ? "As Left" : "As Found";
  const curve =
    c?.points
      .filter((p) => p.phase === phase && p.cycle === "Ascendente")
      .sort((a, b) => a.reference - b.reference)
      .map((p) => ({
        reference: p.reference,
        ascending: evaluatePoint(p, c.snapshot)?.percent ?? 0,
        descending:
          evaluatePoint(
            c.points.find(
              (d) =>
                d.phase === phase &&
                d.cycle === "Descendente" &&
                Math.abs(d.reference - p.reference) < 1e-6,
            ) ?? p,
            c.snapshot,
          )?.percent ?? 0,
      })) ?? [];
  return (
    <>
      <PageHeading
        title="Certificados de calibração"
        subtitle="Documentação técnica, rastreabilidade e resultados consolidados."
      >
        {c && (
          <ExportButton label="Exportar dados" report={{ ...calibrationReport([c]), title: `Relatório do certificado ${c.certificate_number}`, filename: `certificado-${c.certificate_number.replace(/[^a-zA-Z0-9_-]/g, "-")}` }} />
        )}
        {c && (
          <Button onClick={() => window.print()}>
            <Printer />
            Exportar PDF
          </Button>
        )}
      </PageHeading>
      <div className="filterbar no-print">
        <select
          aria-label="Selecionar certificado"
          value={id}
          onChange={(e) => setId(e.target.value)}
        >
          <option value="">Selecione um certificado</option>
          {calibrations.map((c) => (
            <option key={c.id} value={c.id}>
              {c.certificate_number} · {c.snapshot.tag}
            </option>
          ))}
        </select>
        {c && (
          <Button variant="ghost" onClick={() => setId("")}>
            <ArrowLeft />
            Todos os certificados
          </Button>
        )}
      </div>
      {c ? (
        <article className="certificate">
          <div className="certificate-head">
            <div className="flex items-center gap-3 text-primary">
              <BrandMark />
              <div>
                <h1>INSTRUMETRIA PRO</h1>
                <small>TECNOLOGIA · PRECISÃO · GESTÃO</small>
              </div>
            </div>
            <div>
              <strong className="text-sm">CERTIFICADO DE CALIBRAÇÃO</strong>
              <p className="font-mono text-primary mt-2">{c.certificate_number}</p>
            </div>
          </div>
          {demo && (
            <div className="status-badge status-warning mb-5">
              DEMONSTRAÇÃO — SEM VALIDADE METROLÓGICA
            </div>
          )}
          <div className="certificate-meta">
            {[
              ["Empresa executante", c.company],
              ["Cliente", c.client],
              ["Executante", c.technician],
              ["Data de execução", dateLabel(c.execution_date)],
              [
                "Vencimento previsto",
                dateLabel(addMonths(c.execution_date, c.snapshot.frequency_months)),
              ],
              ["Procedimento", c.procedure],
            ].map(([k, v]) => (
              <div key={k}>
                <span>{k}</span>
                {v || "Não informado"}
              </div>
            ))}
          </div>
          <h2>01 / Identificação do instrumento</h2>
          <div className="certificate-meta">
            {[
              ["TAG / KKS", c.snapshot.tag],
              ["Descrição", c.snapshot.description],
              ["Fabricante / modelo", `${c.snapshot.manufacturer} / ${c.snapshot.model}`],
              ["Número de série", c.snapshot.serial_number],
              ["Localização / área", `${c.snapshot.location} / ${c.snapshot.area}`],
              ["Variável / sinal", `${c.snapshot.variable} / ${c.snapshot.output_signal}`],
              [
                "Faixa de medição",
                `${c.snapshot.range_min} a ${c.snapshot.range_max} ${c.snapshot.unit}`,
              ],
              ["Tolerância admissível", `± ${c.snapshot.tolerance}% do span`],
            ].map(([k, v]) => (
              <div key={k}>
                <span>{k}</span>
                {v || "Não informado"}
              </div>
            ))}
          </div>
          <h2>02 / Padrões e condições ambientais</h2>
          <div className="certificate-meta">
            {[
              ["Padrão / certificado", c.standard],
              ["Rastreabilidade metrológica", c.traceability],
              ["Temperatura ambiente", c.ambient_temperature || "Não aplicável / não informado"],
              ["Umidade relativa", c.humidity || "Não aplicável / não informado"],
            ].map(([k, v]) => (
              <div key={k}>
                <span>{k}</span>
                {v}
              </div>
            ))}
          </div>
          <h2>03 / Resultados das medições</h2>
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Etapa / ciclo</th>
                  <th>Referência</th>
                  <th>Indicado</th>
                  <th>Erro absoluto</th>
                  <th>Erro %</th>
                  <th>U</th>
                  <th>Resultado</th>
                </tr>
              </thead>
              <tbody>
                {c.points.map((p, index) => {
                  const e = evaluatePoint(p, c.snapshot);
                  return (
                    <tr key={index}>
                      <td>
                        {p.phase} · {p.cycle === "Ascendente" ? "↑" : "↓"}
                      </td>
                      <td>{p.reference.toFixed(3)}</td>
                      <td>{p.indicated?.toFixed(3)}</td>
                      <td>{e?.error.toFixed(3)}</td>
                      <td>{e?.percent.toFixed(3)}</td>
                      <td>{p.uncertainty?.toFixed(3)}</td>
                      <td>{e?.approved ? "Aprovado" : "Reprovado"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <small>
            Referência, indicação, erro absoluto e U na unidade {c.snapshot.unit}. Erro percentual
            calculado sobre o span.
          </small>
          <h2>04 / Curva de calibração · {phase}</h2>
          <div className="chart-wrap">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={curve} margin={{ left: 0, right: 20, top: 10, bottom: 10 }}>
                <CartesianGrid stroke="var(--chart-grid)" strokeDasharray="3 3" />
                <XAxis dataKey="reference" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} unit="%" />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 10 }} />
                <Line
                  isAnimationActive={false}
                  type="linear"
                  dataKey="ascending"
                  name="Ascendente"
                  stroke="var(--primary)"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
                <Line
                  isAnimationActive={false}
                  type="linear"
                  dataKey="descending"
                  name="Descendente"
                  stroke="var(--success)"
                  strokeWidth={2}
                  strokeDasharray="5 3"
                  dot={{ r: 3 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="certificate-meta">
            <div>
              <span>Histerese máxima (% span)</span>
              {Math.max(0, ...curve.map((p) => Math.abs(p.ascending - p.descending))).toFixed(3)}%
            </div>
            <div>
              <span>Maior |erro| + U (% span)</span>
              {c.max_error.toFixed(3)}%
            </div>
          </div>
          <h2>05 / Regra de decisão e avaliação</h2>
          <p className="text-xs leading-6">
            Aprovado quando |erro| + U ≤ tolerância em todos os pontos da etapa final. U é a
            incerteza expandida fornecida pelo executante. A etapa As Left, quando existente, define
            a decisão final. A incerteza não é estimada automaticamente.
          </p>
          <p className="mt-3">
            <span
              className={`status-badge ${c.result === "Aprovado" ? "status-success" : "status-danger"}`}
            >
              {c.result}
            </span>
          </p>
          <h2>Observações técnicas</h2>
          <p className="text-xs leading-6">{c.observations || "Sem observações adicionais."}</p>
          <div className="certificate-meta mt-10">
            <div className="border-t border-border pt-3">
              {c.technician}
              <span>Profissional executante / assinatura</span>
            </div>
            <div className="border-t border-border pt-3">
              Aprovação técnica<span>Nome / assinatura</span>
            </div>
          </div>
          <p className="text-[9px] text-muted-foreground mt-6 leading-5">
            Este certificado não constitui declaração de acreditação ou de conformidade normativa. A
            rastreabilidade, a incerteza e a aprovação técnica são responsabilidade da empresa
            executante. A assinatura deve ser realizada após revisão.{" "}
            {c.result === "Reprovado"
              ? "Instrumento reprovado: a data prevista não autoriza uso nem renova sua validade."
              : ""}
          </p>
        </article>
      ) : calibrations.length ? (
        <div className="table-frame">
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Número do certificado</th>
                  <th>Instrumento</th>
                  <th>Data de execução</th>
                  <th>Resultado</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {calibrations.map((c) => (
                  <tr key={c.id}>
                    <td className="tag-name">{c.certificate_number}</td>
                    <td>
                      {c.snapshot.tag} · {c.snapshot.variable}
                    </td>
                    <td>{dateLabel(c.execution_date)}</td>
                    <td>
                      <span
                        className={`status-badge ${c.result === "Aprovado" ? "status-success" : "status-danger"}`}
                      >
                        {c.result}
                      </span>
                    </td>
                    <td>
                      <Button variant="ghost" size="sm" onClick={() => setId(c.id)}>
                        <FileCheck2 />
                        Visualizar
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <EmptyState
          title="Seus certificados aparecerão aqui"
          description="Registre uma calibração para gerar o primeiro certificado."
          action={
            <Button asChild>
              <Link to="/calibracoes">Nova calibração</Link>
            </Button>
          }
        />
      )}
    </>
  );
}
