import { Link } from "@tanstack/react-router";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ArrowUpRight, MoreHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { DashboardCounts } from "./dashboard-stats";

export type MonthlyCalibration = { month: string; total: number; approved: number };

export function CalibrationPerformanceChart({
  monthly,
  calibrationCount,
}: {
  monthly: MonthlyCalibration[];
  calibrationCount: number;
}) {
  return (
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
          <BarChart data={monthly} margin={{ top: 15, right: 4, left: -27, bottom: 0 }} barGap={5}>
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
          <strong>{calibrationCount}</strong> calibrações registradas
        </span>
        <Link to="/relatorios" className="text-primary">
          Ver relatório <ArrowUpRight size={11} className="inline" />
        </Link>
      </div>
    </section>
  );
}

export function ComplianceCard({
  counts,
  coverage,
  instrumentCount,
}: {
  counts: DashboardCounts;
  coverage: number;
  instrumentCount: number;
}) {
  const segments = [
    { name: "Em dia", value: counts.good, color: "var(--success)" },
    { name: "A vencer", value: counts.soon, color: "var(--warning)" },
    { name: "Vencidos", value: counts.overdue, color: "var(--danger)" },
    { name: "Sem registro", value: counts.empty, color: "var(--border)" },
  ];
  const chartData = instrumentCount
    ? segments
    : [{ name: "Sem instrumentos", value: 1, color: "var(--border)" }];

  return (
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
              data={chartData}
              innerRadius={61}
              outerRadius={73}
              paddingAngle={instrumentCount ? 3 : 0}
              dataKey="value"
              startAngle={90}
              endAngle={-270}
              stroke="none"
            >
              {chartData.map((segment) => (
                <Cell key={segment.name} fill={segment.color} />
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
        ].map((item) => (
          <div className="compliance-item" key={item.label}>
            <i className={`dot ${item.tone}`} />
            {item.label}
            <strong>{String(item.value).padStart(2, "0")}</strong>
          </div>
        ))}
      </div>
    </section>
  );
}
