import { createPoints, type Calibration, type Instrument, type Variable } from "./model";
const specs: {
  variable: Variable;
  prefix: string;
  description: string;
  manufacturer: string;
  model: string;
  high: number;
  low: number;
  unit: string;
}[] = [
  {
    variable: "Pressão",
    prefix: "PT",
    description: "Transmissor de pressão",
    manufacturer: "Rosemount",
    model: "3051",
    low: 0,
    high: 10,
    unit: "bar",
  },
  {
    variable: "Temperatura",
    prefix: "TT",
    description: "Transmissor de temperatura",
    manufacturer: "Endress+Hauser",
    model: "iTEMP TMT82",
    low: 0,
    high: 200,
    unit: "°C",
  },
  {
    variable: "Vazão",
    prefix: "FT",
    description: "Medidor de vazão eletromagnético",
    manufacturer: "Siemens",
    model: "SITRANS FM",
    low: 0,
    high: 100,
    unit: "m³/h",
  },
  {
    variable: "Nível",
    prefix: "LT",
    description: "Transmissor de nível",
    manufacturer: "VEGA",
    model: "VEGAPULS 64",
    low: 0,
    high: 5,
    unit: "m",
  },
];
export const demoInstruments: Instrument[] = Array.from({ length: 48 }, (_, i) => {
  const s = specs[i % 4] ?? specs[0];
  if (!s) throw new Error("Especificação ausente");
  const next =
    i < 36
      ? `2027-0${(i % 5) + 1}-${String((i % 20) + 5).padStart(2, "0")}`
      : i < 41
        ? `2026-12-${String((i - 36) * 4 + 5).padStart(2, "0")}`
        : i < 45
          ? `2026-11-${String((i % 20) + 1).padStart(2, "0")}`
          : null;
  return {
    id: `demo-${i}`,
    tag: `${s.prefix}-${String(101 + i).padStart(3, "0")}`,
    description: s.description,
    manufacturer: s.manufacturer,
    model: s.model,
    serial_number: `DEMO-${2400 + i}`,
    location: `Unidade ${(i % 3) + 1}`,
    area: ["Utilidades", "Área de processo", "Geração de energia"][i % 3] ?? "Utilidades",
    variable: s.variable,
    range_min: s.low,
    range_max: s.high,
    unit: s.unit,
    output_signal: "4–20 mA",
    tolerance: 0.5,
    frequency_months: 12,
    last_calibration: next
      ? next.replace("2027", "2026").replace("2026-12", "2025-12").replace("2026-11", "2025-11")
      : null,
    next_calibration: next,
    technician: "Carlos Silva",
    last_result: next ? "Aprovado" : null,
  };
});
export const demoCalibrations: Calibration[] = demoInstruments
  .slice(0, 30)
  .map((instrument, i) => ({
    id: `demo-cal-${i}`,
    instrument_id: instrument.id,
    certificate_number: `IP-2026-${String(i + 1).padStart(4, "0")}`,
    execution_date: `2026-${String((i % 6) + 7).padStart(2, "0")}-${String((i % 24) + 1).padStart(2, "0")}`,
    technician: "Carlos Silva",
    company: "Metrologia Industrial — demonstração",
    client: "Unidade industrial — demonstração",
    standard: "Calibrador multifunção DEMO-001",
    traceability: "Dados ilustrativos; não representam rastreabilidade real.",
    procedure: "Procedimento demonstrativo de comparação em cinco pontos",
    ambient_temperature: "23 °C",
    humidity: "48 %",
    observations: "Registro fictício para demonstração.",
    snapshot: instrument,
    points: createPoints(instrument).map((p) => ({
      ...p,
      indicated: p.reference,
      uncertainty: 0.001 * (instrument.range_max - instrument.range_min),
      signal:
        4 +
        ((p.reference - instrument.range_min) / (instrument.range_max - instrument.range_min)) * 16,
    })),
    result: "Aprovado",
    max_error: 0.1,
  }));
