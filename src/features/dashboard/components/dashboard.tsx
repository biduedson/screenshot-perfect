import { useMemo } from "react";
import { Link } from "@tanstack/react-router";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import {
  Gauge,
  CheckCheck,
  Clock3,
  TriangleAlert,
  Plus,
  Download,
  CalendarDays,
  ArrowUpRight,
  ArrowRight,
  MoreHorizontal,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useWorkspace } from "@/features/calibration/context";
import { getStatus, dateLabel } from "@/features/calibration/model";
import {
  PageHeading,
  StatusBadge,
  VariableLabel,
  downloadCSV,
} from "@/components/shared/primitives";
export function Dashboard() {
  const { instruments, calibrations, today } = useWorkspace();
  const counts = {
    good: instruments.filter((i) => getStatus(i, today) === "Em dia").length,
    soon: instruments.filter((i) => getStatus(i, today) === "Próximo do vencimento").length,
    overdue: instruments.filter((i) => ["Vencido", "Reprovado"].includes(getStatus(i, today)))
      .length,
    empty: instruments.filter((i) => getStatus(i, today) === "Sem calibração").length,
  };
  const coverage = instruments.length
    ? Math.round(((counts.good + counts.soon) / instruments.length) * 100)
    : 0;
  const upcoming = [...instruments]
    .filter((i) => i.next_calibration)
    .sort((a, b) => (a.next_calibration ?? "").localeCompare(b.next_calibration ?? ""))
    .slice(0, 5);
  const alerts = [...instruments]
    .filter((i) => ["Vencido", "Próximo do vencimento", "Reprovado"].includes(getStatus(i, today)))
    .sort((a, b) => (a.next_calibration ?? "").localeCompare(b.next_calibration ?? ""))
    .slice(0, 3);
  const monthly = useMemo(() => {
    const end = new Date(today + "T12:00:00Z");
    return Array.from({ length: 6 }, (_, i) => {
      const date = new Date(Date.UTC(end.getUTCFullYear(), end.getUTCMonth() - 5 + i, 1));
      const key = date.toISOString().slice(0, 7);
      return {
        month: date
          .toLocaleDateString("pt-BR", { month: "short", timeZone: "UTC" })
          .replace(".", ""),
        total: calibrations.filter((c) => c.execution_date.startsWith(key)).length,
        approved: calibrations.filter(
          (c) => c.execution_date.startsWith(key) && c.result === "Aprovado",
        ).length,
      };
    });
  }, [calibrations, today]);
  const donut = [
    { name: "Em dia", value: counts.good, color: "var(--success)" },
    { name: "A vencer", value: counts.soon, color: "var(--warning)" },
    { name: "Vencidos", value: counts.overdue, color: "var(--danger)" },
    { name: "Sem registro", value: counts.empty, color: "var(--border)" },
  ];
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
        <Button
          variant="outline"
          size="icon"
          title="Exportar resumo"
          aria-label="Exportar resumo"
          onClick={() =>
            downloadCSV(
              "resumo-calibracao.csv",
              ["Indicador", "Quantidade"],
              [
                ["Total de instrumentos", instruments.length],
                ["Em dia", counts.good],
                ["A vencer", counts.soon],
                ["Vencidos e reprovados", counts.overdue],
                ["Sem registro", counts.empty],
              ],
            )
          }
        >
          <Download />
        </Button>
        <Button asChild>
          <Link to="/calibracoes">
            <Plus />
            Nova calibração
          </Link>
        </Button>
      </PageHeading>
      <div className="stats-grid">
        {[
          {
            label: "Total de instrumentos",
            value: instruments.length,
            icon: Gauge,
            tone: "",
            foot: "Instrumentos no seu inventário",
          },
          {
            label: "Calibrações em dia",
            value: counts.good,
            icon: CheckCheck,
            tone: "success",
            foot: `${instruments.length ? Math.round((counts.good / instruments.length) * 100) : 0}% do total de instrumentos`,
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
        ].map((s) => (
          <div className="stat-card" key={s.label}>
            <div className="stat-top">
              <span className="stat-label">{s.label}</span>
              <span className={`stat-icon ${s.tone}`}>
                <s.icon size={17} />
              </span>
            </div>
            <div className="stat-value">{String(s.value).padStart(2, "0")}</div>
            <div className="stat-foot">
              <span
                className={
                  s.tone === "success"
                    ? "text-success"
                    : s.tone === "warning"
                      ? "text-warning"
                      : s.tone === "danger"
                        ? "text-danger"
                        : ""
                }
              >
                {s.tone === "success" ? <ArrowUpRight /> : <s.icon />}
              </span>
              {s.foot}
            </div>
          </div>
        ))}
      </div>
      <div className="dashboard-middle">
        <section className="chart-section">
          <div className="section-head">
            <div>
              <h2>Desempenho das calibrações</h2>
              <p>Execuções e aprovações nos últimos 6 meses</p>
            </div>
            <div className="chart-legend">
              <span>
                <i className="legend-dot" />
                Realizadas
              </span>
              <span>
                <i className="legend-dot success" />
                Aprovadas
              </span>
            </div>
          </div>
          <div className="chart-wrap">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={monthly}
                margin={{ top: 15, right: 4, left: -27, bottom: 0 }}
                barGap={5}
              >
                <CartesianGrid vertical={false} stroke="var(--chart-grid)" strokeDasharray="3 3" />
                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "var(--muted-foreground)", fontSize: 10 }}
                  dy={8}
                />
                <YAxis
                  allowDecimals={false}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "var(--muted-foreground)", fontSize: 9 }}
                />
                <Tooltip cursor={{ fill: "var(--muted)" }} />
                <Bar
                  isAnimationActive={false}
                  dataKey="total"
                  name="Realizadas"
                  fill="var(--primary)"
                  radius={[3, 3, 0, 0]}
                  maxBarSize={22}
                />
                <Bar
                  isAnimationActive={false}
                  dataKey="approved"
                  name="Aprovadas"
                  fill="var(--success)"
                  radius={[3, 3, 0, 0]}
                  maxBarSize={22}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="chart-footer">
            <span>
              <strong>{calibrations.length}</strong> calibrações registradas
            </span>
            <Link to="/relatorios" className="text-primary">
              Ver relatório <ArrowUpRight size={11} className="inline" />
            </Link>
          </div>
        </section>
        <section className="compliance-section">
          <div className="section-head">
            <div>
              <h2>Atendimento ao plano</h2>
              <p>Distribuição atual dos instrumentos</p>
            </div>
            <Button
              variant="ghost"
              size="icon"
              title="Ver planejamento"
              aria-label="Ver planejamento"
              asChild
            >
              <Link to="/planejamento">
                <MoreHorizontal />
              </Link>
            </Button>
          </div>
          <div className="compliance-ring">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  isAnimationActive={false}
                  data={
                    instruments.length
                      ? donut
                      : [{ name: "Sem instrumentos", value: 1, color: "var(--border)" }]
                  }
                  innerRadius={61}
                  outerRadius={73}
                  paddingAngle={instruments.length ? 3 : 0}
                  dataKey="value"
                  startAngle={90}
                  endAngle={-270}
                  stroke="none"
                >
                  {(instruments.length
                    ? donut
                    : [{ name: "Sem instrumentos", value: 1, color: "var(--border)" }]
                  ).map((d) => (
                    <Cell key={d.name} fill={d.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="ring-label">
              <strong>{coverage}%</strong>
              <span>do plano atendido</span>
            </div>
          </div>
          <div className="compliance-list">
            {[
              { label: "Em dia", value: counts.good, tone: "success" },
              { label: "A vencer", value: counts.soon, tone: "warning" },
              { label: "Vencidos", value: counts.overdue, tone: "danger" },
              { label: "Sem registro", value: counts.empty, tone: "neutral" },
            ].map((s) => (
              <div className="compliance-item" key={s.label}>
                <i className={`dot ${s.tone}`} />
                {s.label}
                <strong>{String(s.value).padStart(2, "0")}</strong>
              </div>
            ))}
          </div>
        </section>
      </div>
      <div className="bottom-grid">
        <section className="table-section">
          <div className="section-head">
            <h2>
              Próximas calibrações <span className="count">{upcoming.length} instrumentos</span>
            </h2>
            <Button variant="link" size="sm" asChild>
              <Link to="/planejamento">
                Ver todos <ArrowRight size={12} />
              </Link>
            </Button>
          </div>
          <div className="table-frame">
            <div className="table-scroll">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Instrumento</th>
                    <th>Variável</th>
                    <th>Vencimento</th>
                    <th>Situação</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {upcoming.map((i) => (
                    <tr key={i.id}>
                      <td>
                        <Link to="/instrumentos" search={{ q: i.tag }} className="tag-name">
                          {i.tag}
                        </Link>
                        <div className="instrument-desc">{i.description}</div>
                      </td>
                      <td>
                        <VariableLabel variable={i.variable} />
                      </td>
                      <td>{dateLabel(i.next_calibration)}</td>
                      <td>
                        <StatusBadge instrument={i} />
                      </td>
                      <td>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`Calibrar ${i.tag}`}
                          asChild
                        >
                          <Link to="/calibracoes" search={{ tag: i.tag }}>
                            <ArrowUpRight size={14} />
                          </Link>
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {!upcoming.length && (
                <div className="empty-state">Nenhuma calibração programada.</div>
              )}
            </div>
            <div className="table-foot">
              <span>Ordenado por data de vencimento</span>
              <span>Atualizado hoje</span>
            </div>
          </div>
        </section>
        <section className="alert-section">
          <div className="section-head">
            <h2>Central de atenção</h2>
            <span className="status-badge status-danger">
              {counts.overdue + counts.soon} alertas
            </span>
          </div>
          {alerts.map((i) => {
            const overdue = ["Vencido", "Reprovado"].includes(getStatus(i, today));
            return (
              <Link to="/instrumentos" search={{ q: i.tag }} key={i.id} className="alert-row">
                <span className={`alert-icon ${overdue ? "" : "warning"}`}>
                  {overdue ? <TriangleAlert size={17} /> : <Clock3 size={17} />}
                </span>
                <div>
                  <h3>
                    {overdue ? "Calibração vencida" : "Vencimento próximo"} · {i.tag}
                  </h3>
                  <p>
                    {i.description}
                    <br />
                    {i.area}
                  </p>
                  <div className="alert-date">
                    <CalendarDays size={10} />
                    {dateLabel(i.next_calibration)}
                  </div>
                </div>
                <ChevronArrow />
              </Link>
            );
          })}
          {!alerts.length && (
            <div className="empty-state">
              <CheckCheck size={25} />
              Nenhuma pendência no momento.
            </div>
          )}
          <Link to="/planejamento" className="alert-link">
            Acompanhar planejamento <ArrowRight size={12} />
          </Link>
        </section>
      </div>
    </>
  );
}
function ChevronArrow() {
  return <ArrowUpRight size={13} className="ml-auto shrink-0 text-muted-foreground" />;
}
