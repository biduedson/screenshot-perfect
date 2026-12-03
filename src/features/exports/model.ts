export type ExportCell = string | number | null;
export type ExportColumn = { label: string; kind?: "date" | "number"; width?: number };
export type ExportSection = {
  title: string;
  columns: ExportColumn[];
  rows: ExportCell[][];
  note?: string;
};
export type ExportReport = {
  title: string;
  filename: string;
  description: string;
  sections: ExportSection[];
  summary: { label: string; value: ExportCell }[];
  filters?: string;
};
export type ExportContext = {
  company: string;
  author: string;
  demo: boolean;
  referenceDate: string;
  generatedAt: Date;
};
export type ExportPalette = Record<"ink" | "primary" | "paper" | "muted" | "line" | "success" | "danger" | "warning", string>;

export function displayCell(value: ExportCell, column?: ExportColumn): string {
  if (value === null || value === "") return "—";
  if (column?.kind === "date" && typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return value.split("-").reverse().join("/");
  }
  return typeof value === "number"
    ? new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 6 }).format(value)
    : value;
}