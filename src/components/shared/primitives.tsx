import { Gauge, Thermometer, Waves, Layers, Inbox } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import {
  getStatus,
  STATUS_CLASS,
  type Instrument,
  type Variable,
} from "@/features/calibration/model";
import { useWorkspace } from "@/features/calibration/context";
export const variableIcons = {
  Pressão: Gauge,
  Temperatura: Thermometer,
  Vazão: Waves,
  Nível: Layers,
};
export function VariableLabel({ variable }: { variable: Variable }) {
  const Icon = variableIcons[variable];
  return (
    <span className="variable-icon">
      <Icon />
      {variable}
    </span>
  );
}
export function StatusBadge({ instrument }: { instrument: Instrument }) {
  const { today } = useWorkspace();
  const s = getStatus(instrument, today);
  return (
    <span className={`status-badge ${STATUS_CLASS[s]}`}>
      {s === "Próximo do vencimento" ? "A vencer" : s}
    </span>
  );
}
export function PageHeading({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children?: ReactNode;
}) {
  return (
    <div className="page-heading">
      <div>
        <div className="eyebrow">INSTRUMETRIA PRO 4.0</div>
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>
      <div className="heading-actions">{children}</div>
    </div>
  );
}
export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="empty-state">
      <Inbox size={35} />
      <h2>{title}</h2>
      <p>{description}</p>
      {action}
    </div>
  );
}
export function Field({
  label,
  children,
  wide = false,
}: {
  label: string;
  children: ReactNode;
  wide?: boolean;
}) {
  return (
    <div className={`field ${wide ? "wide" : ""}`}>
      <label>
        {label}
        {children}
      </label>
    </div>
  );
}
export function downloadCSV(name: string, headers: string[], rows: (string | number | null)[][]) {
  const esc = (v: string | number | null) => `"${String(v ?? "").replaceAll('"', '""')}"`;
  const csv = "\uFEFF" + [headers, ...rows].map((r) => r.map(esc).join(";")).join("\r\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}
export function PrintButton() {
  return (
    <Button variant="outline" onClick={() => window.print()}>
      Salvar PDF / imprimir
    </Button>
  );
}
