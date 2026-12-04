import { useState, type Dispatch, type SetStateAction } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  createPoints,
  evaluatePoint,
  expectedSignal,
  type Instrument,
  type Point,
} from "@/features/calibration/model";

type MeasurementKey = "indicated" | "uncertainty" | "signal";

export function CalibrationMeasurements({
  instrument,
  points,
  setPoints,
  phase,
  cycle,
  onPhaseChange,
  onCycleChange,
  onAddPhase,
}: {
  instrument: Instrument;
  points: Point[];
  setPoints: Dispatch<SetStateAction<Point[]>>;
  phase: Point["phase"];
  cycle: Point["cycle"];
  onPhaseChange: (phase: Point["phase"]) => void;
  onCycleChange: (cycle: Point["cycle"]) => void;
  onAddPhase: () => void;
}) {
  const [custom, setCustom] = useState("");

  function update(index: number, key: MeasurementKey, value: string) {
    setPoints((current) =>
      current.map((point, pointIndex) =>
        pointIndex === index ? { ...point, [key]: value === "" ? null : Number(value) } : point,
      ),
    );
  }

  function addCustomPoint() {
    const percent = Number(custom);
    if (custom === "" || percent < 0 || percent > 100) {
      toast.error("Informe um ponto entre 0% e 100%.");
      return;
    }

    const reference =
      instrument.range_min + ((instrument.range_max - instrument.range_min) * percent) / 100;
    if (
      points.some((point) => point.phase === phase && Math.abs(point.reference - reference) < 1e-6)
    ) {
      toast.error("Este ponto já está incluído.");
      return;
    }

    setPoints((current) => [
      ...current,
      ...(["Ascendente", "Descendente"] as const).map((currentCycle) => ({
        reference,
        indicated: null,
        uncertainty: null,
        signal: null,
        phase,
        cycle: currentCycle,
      })),
    ]);
    setCustom("");
  }

  const visiblePoints = points
    .map((point, index) => ({ point, index }))
    .filter(({ point }) => point.phase === phase && point.cycle === cycle)
    .sort((a, b) =>
      cycle === "Ascendente"
        ? a.point.reference - b.point.reference
        : b.point.reference - a.point.reference,
    );

  return (
    <>
      <div className="section-head">
        <h2>03 / Medições e avaliação</h2>
        <Button variant="outline" type="button" size="sm" onClick={onAddPhase}>
          <Plus />
          Após ajuste
        </Button>
      </div>

      <div className="mb-4 flex flex-wrap gap-3">
        <div className="flex gap-1">
          {(["As Found", "As Left"] as const)
            .filter((item) => item === "As Found" || points.some((point) => point.phase === item))
            .map((item) => (
              <Button
                key={item}
                type="button"
                size="sm"
                variant={phase === item ? "default" : "outline"}
                onClick={() => onPhaseChange(item)}
              >
                {item === "As Found" ? "Antes do ajuste · As Found" : "Após ajuste · As Left"}
              </Button>
            ))}
        </div>
        <div className="flex gap-1">
          {(["Ascendente", "Descendente"] as const).map((item) => (
            <Button
              key={item}
              type="button"
              size="sm"
              variant={cycle === item ? "secondary" : "ghost"}
              onClick={() => onCycleChange(item)}
            >
              {item}
            </Button>
          ))}
        </div>
      </div>

      <div className="table-frame">
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Ponto</th>
                <th>Referência ({instrument.unit})</th>
                <th>Indicado ({instrument.unit})</th>
                <th>U expandida ({instrument.unit})</th>
                {instrument.output_signal === "4–20 mA" && (
                  <>
                    <th>Esperado (mA)</th>
                    <th>Encontrado (mA)</th>
                  </>
                )}
                <th>Erro (% span)</th>
                <th>Avaliação</th>
              </tr>
            </thead>
            <tbody>
              {visiblePoints.map(({ point, index }) => {
                const evaluation = evaluatePoint(point, instrument);
                return (
                  <tr key={index}>
                    <td>
                      {(
                        ((point.reference - instrument.range_min) /
                          (instrument.range_max - instrument.range_min)) *
                        100
                      ).toFixed(0)}
                      %
                    </td>
                    <td className="font-mono">{Number(point.reference.toFixed(6))}</td>
                    <td>
                      <input
                        className="point-input"
                        aria-label={`Indicado ${phase} ${cycle} ${point.reference}`}
                        type="number"
                        step="any"
                        value={point.indicated ?? ""}
                        onChange={(event) => update(index, "indicated", event.target.value)}
                      />
                    </td>
                    <td>
                      <input
                        className="point-input"
                        aria-label={`Incerteza ${phase} ${cycle} ${point.reference}`}
                        type="number"
                        step="any"
                        min="0"
                        value={point.uncertainty ?? ""}
                        onChange={(event) => update(index, "uncertainty", event.target.value)}
                      />
                    </td>
                    {instrument.output_signal === "4–20 mA" && (
                      <>
                        <td className="font-mono">
                          {expectedSignal(
                            point.reference,
                            instrument.range_min,
                            instrument.range_max,
                          ).toFixed(3)}
                        </td>
                        <td>
                          <input
                            className="point-input"
                            aria-label={`Sinal ${phase} ${cycle} ${point.reference}`}
                            type="number"
                            step="any"
                            value={point.signal ?? ""}
                            onChange={(event) => update(index, "signal", event.target.value)}
                          />
                        </td>
                      </>
                    )}
                    <td className="font-mono">
                      {evaluation ? evaluation.percent.toFixed(3) : "—"}
                    </td>
                    <td>
                      <span
                        className={`status-badge ${!evaluation ? "status-neutral" : evaluation.approved ? "status-success" : "status-danger"}`}
                      >
                        {evaluation ? (evaluation.approved ? "Aprovado" : "Reprovado") : "Pendente"}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="no-print mt-3 flex items-center gap-2">
        <input
          className="point-input"
          aria-label="Ponto adicional em porcentagem"
          type="number"
          min="0"
          max="100"
          placeholder="% da faixa"
          value={custom}
          onChange={(event) => setCustom(event.target.value)}
        />
        <Button type="button" variant="ghost" size="sm" onClick={addCustomPoint}>
          <Plus />
          Adicionar ponto
        </Button>
      </div>
    </>
  );
}
