import { describe, it, expect } from "vitest";
import {
  VARIABLES,
  getStatus,
  expectedSignal,
  addMonths,
  evaluateCalibration,
  createPoints,
  evaluatePoint,
} from "./model";
import { demoInstruments } from "./demo";
const instrument = demoInstruments[0];
if (!instrument) throw new Error("Fixture missing");
describe("Regras metrológicas", () => {
  it("limita as variáveis às quatro variáveis industriais", () =>
    expect([...VARIABLES]).toEqual(["Pressão", "Temperatura", "Vazão", "Nível"]));
  it("converte 0, 25, 50, 75 e 100% para 4, 8, 12, 16 e 20 mA", () =>
    expect([0, 2.5, 5, 7.5, 10].map((v) => expectedSignal(v, 0, 10))).toEqual([4, 8, 12, 16, 20]));
  it("sinaliza datas vencidas em vermelho e sem data como sem calibração", () => {
    expect(getStatus({ next_calibration: "2026-12-01", last_result: null }, "2026-12-02")).toBe(
      "Vencido",
    );
    expect(getStatus({ next_calibration: null, last_result: null })).toBe("Sem calibração");
  });
  it("considera vencimento em 30 dias próximo e em 31 em dia", () => {
    expect(getStatus({ next_calibration: "2027-01-01", last_result: null }, "2026-12-02")).toBe(
      "Próximo do vencimento",
    );
    expect(getStatus({ next_calibration: "2027-01-02", last_result: null }, "2026-12-02")).toBe(
      "Em dia",
    );
  });
  it("calcula vencimento por meses preservando fim de mês", () =>
    expect(addMonths("2026-01-31", 1)).toBe("2026-02-28"));
  it("calcula erro absoluto e percentual em relação ao span", () => {
    const p = evaluatePoint(
      {
        reference: 5,
        indicated: 5.02,
        uncertainty: 0.001,
        phase: "As Found",
        cycle: "Ascendente",
        signal: null,
      },
      instrument,
    );
    expect(p?.error).toBeCloseTo(0.02);
    expect(p?.percent).toBeCloseTo(0.2);
  });
  it("inclui incerteza na regra de decisão e reprova acima da tolerância", () => {
    const points = createPoints(instrument).map((p) => ({
      ...p,
      indicated: p.reference + 0.04,
      uncertainty: 0.02,
    }));
    expect(evaluateCalibration(points, instrument)?.result).toBe("Reprovado");
  });
  it("não aceita registros incompletos", () =>
    expect(evaluateCalibration(createPoints(instrument), instrument)).toBeNull());
  it("não aceita pontos duplicados", () => {
    const p = createPoints(instrument).map((p) => ({
      ...p,
      indicated: p.reference,
      uncertainty: 0,
    }));
    const first = p[0];
    if (!first) throw new Error("Fixture");
    expect(evaluateCalibration([...p, first], instrument)).toBeNull();
  });
  it("avalia após ajuste sem ocultar os pontos antes do ajuste", () => {
    const found = createPoints(instrument).map((p) => ({
      ...p,
      indicated: p.reference + 1,
      uncertainty: 0,
    }));
    const left = createPoints(instrument, "As Left").map((p) => ({
      ...p,
      indicated: p.reference,
      uncertainty: 0,
    }));
    expect(evaluateCalibration([...found, ...left], instrument)?.result).toBe("Aprovado");
  });
  it("simula aprovação nas quatro variáveis", () => {
    for (const i of demoInstruments.slice(0, 4)) {
      const points = createPoints(i).map((p) => ({ ...p, indicated: p.reference, uncertainty: 0 }));
      expect(evaluateCalibration(points, i)?.result).toBe("Aprovado");
    }
  });
});
