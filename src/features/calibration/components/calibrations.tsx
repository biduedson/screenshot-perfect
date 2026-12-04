import { useState, type FormEvent } from "react";
import { useSearch, Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ArrowRight, SlidersHorizontal } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useWorkspace } from "@/features/calibration/context";
import {
  createPoints,
  evaluateCalibration,
  type Instrument,
  type Point,
} from "@/features/calibration/model";
import { saveCalibration } from "@/features/calibration/workspace.functions";
import { EmptyState, Field, PageHeading } from "@/components/shared/primitives";
import { ExportButton } from "@/components/shared/export-button";
import { calibrationReport } from "@/features/exports/reports";
import { CalibrationMetadataFields, type CalibrationMetadata } from "./calibration-metadata-fields";
import { CalibrationMeasurements } from "./calibration-measurements";
import { CalibrationDecisionPanel } from "./calibration-decision-panel";
import { CalibrationHistory } from "./calibration-history";

export function Calibrations() {
  const { instruments, calibrations, profile, demo, today, refresh } = useWorkspace();
  const search = useSearch({ strict: false }) as { tag?: string };
  const [tag, setTag] = useState(search.tag ?? "");
  const [points, setPoints] = useState<Point[]>(() => {
    const instrument = instruments.find((item) => item.tag === search.tag);
    return instrument ? createPoints(instrument) : [];
  });
  const [phase, setPhase] = useState<Point["phase"]>("As Found");
  const [cycle, setCycle] = useState<Point["cycle"]>("Ascendente");
  const [busy, setBusy] = useState(false);
  const [meta, setMeta] = useState<CalibrationMetadata>({
    execution_date: today,
    technician: profile?.display_name ?? "",
    company: profile?.company ?? "",
    client: "",
    standard: "",
    traceability: "",
    procedure: "Comparação direta — cinco pontos, ciclos ascendente e descendente",
    ambient_temperature: "",
    humidity: "",
    observations: "",
  });
  const instrument = instruments.find((item) => item.tag === tag);
  const save = useServerFn(saveCalibration);
  const navigate = useNavigate();
  const result = instrument ? evaluateCalibration(points, instrument) : null;

  function selectInstrument(value: string) {
    if (
      points.some((point) => point.indicated !== null) &&
      !window.confirm("Trocar o instrumento descarta as medições não salvas. Continuar?")
    )
      return;

    setTag(value);
    const selected = instruments.find((item) => item.tag === value);
    setPoints(selected ? createPoints(selected) : []);
    setPhase("As Found");
    setCycle("Ascendente");
  }

  function addPhase() {
    if (!instrument) return;
    if (!points.some((point) => point.phase === "As Left"))
      setPoints((current) => [...current, ...createPoints(instrument, "As Left")]);
    setPhase("As Left");
    setCycle("Ascendente");
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!instrument || !result) return;
    if (demo) {
      toast.info("Acesse sua conta para guardar a calibração.");
      return;
    }

    setBusy(true);
    try {
      const calibration = await save({
        data: {
          ...meta,
          instrument_id: instrument.id,
          points: points.map((point) => ({
            ...point,
            indicated: point.indicated ?? 0,
            uncertainty: point.uncertainty ?? 0,
          })),
        },
      });
      await refresh();
      toast.success(`Calibração registrada: ${calibration.result}.`);
      await navigate({ to: "/certificados", search: { id: calibration.id } });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Não foi possível registrar.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <PageHeading
        title="Calibrações"
        subtitle="Resultados rastreáveis, do primeiro ponto à decisão final."
      >
        <ExportButton label="Exportar histórico" report={calibrationReport(calibrations)} />
      </PageHeading>

      <div className="form-panel">
        <div className="section-head">
          <h2>
            <SlidersHorizontal size={16} className="inline mr-2 text-primary" />
            Nova calibração
          </h2>
          <span className="text-xs text-muted-foreground">01 / Identificação do instrumento</span>
        </div>

        <InstrumentSelector instruments={instruments} tag={tag} onSelect={selectInstrument} />

        {!instruments.length && (
          <EmptyState
            title="Cadastre um instrumento primeiro"
            description="O registro técnico será vinculado à TAG do instrumento."
            action={
              <Button asChild>
                <Link to="/instrumentos">
                  Ir para instrumentos <ArrowRight />
                </Link>
              </Button>
            }
          />
        )}

        <form onSubmit={submit}>
          {instrument && (
            <>
              <InstrumentSummary instrument={instrument} />
              <CalibrationMetadataFields meta={meta} setMeta={setMeta} today={today} />
              <CalibrationMeasurements
                instrument={instrument}
                points={points}
                setPoints={setPoints}
                phase={phase}
                cycle={cycle}
                onPhaseChange={setPhase}
                onCycleChange={setCycle}
                onAddPhase={addPhase}
              />
              <div className="form-section-title">Observações técnicas</div>
              <Field label="Observações / ajuste realizado">
                <textarea
                  rows={3}
                  value={meta.observations}
                  onChange={(event) =>
                    setMeta((current) => ({ ...current, observations: event.target.value }))
                  }
                />
              </Field>
              <CalibrationDecisionPanel demo={demo} busy={busy} result={result} points={points} />
            </>
          )}
        </form>

        <CalibrationHistory calibrations={calibrations} />
      </div>
    </>
  );
}

function InstrumentSelector({
  instruments,
  tag,
  onSelect,
}: {
  instruments: Instrument[];
  tag: string;
  onSelect: (tag: string) => void;
}) {
  return (
    <Field label="Instrumento / TAG">
      <select value={tag} onChange={(event) => onSelect(event.target.value)}>
        <option value="">Selecione um instrumento</option>
        {instruments.map((instrument) => (
          <option value={instrument.tag} key={instrument.id}>
            {instrument.tag} · {instrument.description}
          </option>
        ))}
      </select>
    </Field>
  );
}

function InstrumentSummary({ instrument }: { instrument: Instrument }) {
  return (
    <div className="instrument-summary">
      <div>
        <h2 className="tag-name">{instrument.tag}</h2>
        <p>
          {instrument.description} · {instrument.manufacturer} {instrument.model}
        </p>
      </div>
      <div className="summary-meta">
        <div>
          <small>Faixa de medição</small>
          {instrument.range_min} a {instrument.range_max} {instrument.unit}
        </div>
        <div>
          <small>Tolerância</small>± {instrument.tolerance}% do span
        </div>
        <div>
          <small>Sinal de saída</small>
          {instrument.output_signal}
        </div>
      </div>
    </div>
  );
}
