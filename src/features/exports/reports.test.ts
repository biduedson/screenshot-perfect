import { describe, expect, it } from "vitest";
import { demoCalibrations, demoInstruments } from "@/features/calibration/demo";
import { calibrationReport, inventoryReport } from "./reports";
import { displayCell } from "./model";

describe("Relatório de inventário de instrumentos", () => {
  it("inclui somente os instrumentos filtrados, mesmo os que estão fora da página atual", () => {
    const filtered = demoInstruments.filter((i) => i.variable === "Pressão");
    const report = inventoryReport(filtered, "2026-12-03");
    expect(report.sections[0]?.rows).toHaveLength(12);
    expect(report.sections[0]?.rows.every((row) => row[3] === "Pressão")).toBe(true);
  });
});

describe("Relatório de calibrações", () => {
  it("preserva a faixa e a tolerância registradas na época da calibração", () => {
    const original = demoCalibrations[0];
    if (!original) throw new Error("Fixture ausente");
    const historical = {
      ...original,
      snapshot: { ...original.snapshot, range_min: -5, range_max: 25, tolerance: 0.75 },
    };
    const report = calibrationReport([historical]);
    expect(report.sections[2]?.rows[0]?.slice(4, 6)).toEqual([-5, 25]);
    expect(report.sections[2]?.rows[0]?.[8]).toBe(0.75);
    expect(report.sections[0]?.rows[0]?.[7]).toBe(original.result);
  });

  it("inclui todas as medições e mantém zero diferente de um valor ausente", () => {
    const original = demoCalibrations[0];
    const point = original?.points[0];
    if (!original || !point) throw new Error("Fixture ausente");
    const report = calibrationReport([
      { ...original, points: [{ ...point, indicated: 0, signal: null }] },
    ]);
    expect(report.sections[3]?.rows).toHaveLength(1);
    expect(report.sections[3]?.rows[0]?.[5]).toBe(0);
    expect(report.sections[3]?.rows[0]?.[9]).toBeNull();
  });
});

describe("Formatação de valores nos relatórios", () => {
  it("exibe zero como valor e nulo como ausência", () => {
    expect(displayCell(0)).toBe("0");
    expect(displayCell(null)).toBe("—");
  });
});
