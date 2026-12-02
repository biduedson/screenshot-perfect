export const VARIABLES = ["Pressão", "Temperatura", "Vazão", "Nível"] as const;
export type Variable = (typeof VARIABLES)[number];
export type Instrument = {
  id: string;
  tag: string;
  description: string;
  manufacturer: string;
  model: string;
  serial_number: string;
  location: string;
  area: string;
  variable: Variable;
  range_min: number;
  range_max: number;
  unit: string;
  output_signal: string;
  tolerance: number;
  frequency_months: number;
  last_calibration: string | null;
  next_calibration: string | null;
  technician: string;
  last_result: string | null;
};
export type Point = {
  reference: number;
  indicated: number | null;
  uncertainty: number | null;
  phase: "As Found" | "As Left";
  cycle: "Ascendente" | "Descendente";
  signal: number | null;
};
export type Calibration = {
  id: string;
  instrument_id: string;
  certificate_number: string;
  execution_date: string;
  technician: string;
  company: string;
  client: string;
  standard: string;
  traceability: string;
  procedure: string;
  ambient_temperature: string;
  humidity: string;
  observations: string;
  snapshot: Instrument;
  points: Point[];
  result: string;
  max_error: number;
};
export type Profile = {
  id: string;
  display_name: string;
  company: string;
  job_title: string;
  avatar_url: string;
};
export type Status =
  "Em dia" | "Próximo do vencimento" | "Vencido" | "Sem calibração" | "Reprovado";
export const STATUS_CLASS: Record<Status, string> = {
  "Em dia": "status-success",
  "Próximo do vencimento": "status-warning",
  Vencido: "status-danger",
  "Sem calibração": "status-neutral",
  Reprovado: "status-danger",
};
export function getStatus(
  instrument: Pick<Instrument, "next_calibration" | "last_result">,
  today = "2026-12-02",
): Status {
  if (instrument.last_result === "Reprovado") return "Reprovado";
  if (!instrument.next_calibration) return "Sem calibração";
  const days = Math.round(
    (Date.parse(instrument.next_calibration + "T12:00:00Z") - Date.parse(today + "T12:00:00Z")) /
      86400000,
  );
  if (days < 0) return "Vencido";
  return days <= 30 ? "Próximo do vencimento" : "Em dia";
}
export function dateLabel(value: string | null) {
  return value
    ? new Intl.DateTimeFormat("pt-BR", { timeZone: "UTC" }).format(new Date(value + "T12:00:00Z"))
    : "—";
}
export function addMonths(date: string, months: number) {
  const d = new Date(date + "T12:00:00Z");
  const day = d.getUTCDate();
  d.setUTCDate(1);
  d.setUTCMonth(d.getUTCMonth() + months);
  const end = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate();
  d.setUTCDate(Math.min(day, end));
  return d.toISOString().slice(0, 10);
}
export function expectedSignal(reference: number, low: number, high: number) {
  if (high <= low) throw new Error("Faixa inválida");
  return 4 + ((reference - low) / (high - low)) * 16;
}
export function evaluatePoint(
  p: Point,
  instrument: Pick<Instrument, "range_min" | "range_max" | "tolerance">,
) {
  const span = instrument.range_max - instrument.range_min;
  if (
    span <= 0 ||
    p.indicated === null ||
    p.uncertainty === null ||
    p.uncertainty < 0 ||
    !Number.isFinite(p.indicated) ||
    !Number.isFinite(p.uncertainty)
  )
    return null;
  const error = p.indicated - p.reference;
  const percent = (error / span) * 100;
  const guard = ((Math.abs(error) + p.uncertainty) / span) * 100;
  return {
    error,
    percent,
    guard,
    approved: guard <= instrument.tolerance,
    deviation: guard - instrument.tolerance,
  };
}
export function evaluateCalibration(points: Point[], instrument: Instrument) {
  const finalPhase = points.some((p) => p.phase === "As Left") ? "As Left" : "As Found";
  const final = points.filter((p) => p.phase === finalPhase);
  for (const phase of new Set(points.map((p) => p.phase)))
    for (const cycle of ["Ascendente", "Descendente"] as const)
      for (const fraction of [0, 0.25, 0.5, 0.75, 1]) {
        const ref = instrument.range_min + (instrument.range_max - instrument.range_min) * fraction;
        if (
          points.filter(
            (p) => p.phase === phase && p.cycle === cycle && Math.abs(p.reference - ref) < 1e-6,
          ).length !== 1
        )
          return null;
      }
  if (
    points.some(
      (p) =>
        !evaluatePoint(p, instrument) ||
        p.reference < instrument.range_min ||
        p.reference > instrument.range_max,
    )
  )
    return null;
  const evaluations = final.map((p) => evaluatePoint(p, instrument));
  if (!evaluations.length || evaluations.some((p) => p === null)) return null;
  const max = Math.max(...evaluations.map((p) => p?.guard ?? Infinity));
  return { result: max <= instrument.tolerance ? "Aprovado" : "Reprovado", max_error: max };
}
export function createPoints(instrument: Instrument, phase: Point["phase"] = "As Found"): Point[] {
  return (["Ascendente", "Descendente"] as const).flatMap((cycle) =>
    [0, 0.25, 0.5, 0.75, 1].map((fraction) => ({
      reference: instrument.range_min + (instrument.range_max - instrument.range_min) * fraction,
      indicated: null,
      uncertainty: null,
      phase,
      cycle,
      signal: null,
    })),
  );
}
