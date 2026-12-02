import { useState, type FormEvent } from "react";
import { useSearch, Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import {
  Plus,
  CheckCheck,
  ArrowRight,
  FileCheck2,
  SlidersHorizontal,
  Download,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useWorkspace } from "@/features/calibration/context";
import {
  createPoints,
  evaluatePoint,
  evaluateCalibration,
  expectedSignal,
  dateLabel,
  type Point,
} from "@/features/calibration/model";
import { saveCalibration } from "@/features/calibration/workspace.functions";
import { PageHeading, Field, EmptyState, downloadCSV } from "@/components/shared/primitives";
export function Calibrations() {
  const { instruments, calibrations, profile, demo, today, refresh } = useWorkspace();
  const search = useSearch({ strict: false }) as { tag?: string };
  const [tag, setTag] = useState(search.tag ?? "");
  const [points, setPoints] = useState<Point[]>(() => {
    const i = instruments.find((i) => i.tag === search.tag);
    return i ? createPoints(i) : [];
  });
  const [phase, setPhase] = useState<Point["phase"]>("As Found");
  const [cycle, setCycle] = useState<Point["cycle"]>("Ascendente");
  const [busy, setBusy] = useState(false);
  const [custom, setCustom] = useState("");
  const [meta, setMeta] = useState({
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
  const instrument = instruments.find((i) => i.tag === tag);
  const save = useServerFn(saveCalibration);
  const navigate = useNavigate();
  const result = instrument ? evaluateCalibration(points, instrument) : null;
  function select(value: string) {
    if (
      points.some((p) => p.indicated !== null) &&
      !window.confirm("Trocar o instrumento descarta as medições não salvas. Continuar?")
    )
      return;
    setTag(value);
    const i = instruments.find((i) => i.tag === value);
    setPoints(i ? createPoints(i) : []);
    setPhase("As Found");
    setCycle("Ascendente");
  }
  function update(index: number, key: "indicated" | "uncertainty" | "signal", value: string) {
    setPoints((prev) =>
      prev.map((p, i) => (i === index ? { ...p, [key]: value === "" ? null : Number(value) } : p)),
    );
  }
  function addPhase() {
    if (!instrument) return;
    if (!points.some((p) => p.phase === "As Left"))
      setPoints((p) => [...p, ...createPoints(instrument, "As Left")]);
    setPhase("As Left");
    setCycle("Ascendente");
  }
  function addCustom() {
    if (!instrument) return;
    const percent = Number(custom);
    if (custom === "" || percent < 0 || percent > 100) {
      toast.error("Informe um ponto entre 0% e 100%.");
      return;
    }
    const reference =
      instrument.range_min + ((instrument.range_max - instrument.range_min) * percent) / 100;
    if (points.some((p) => p.phase === phase && Math.abs(p.reference - reference) < 1e-6)) {
      toast.error("Este ponto já está incluído.");
      return;
    }
    setPoints((prev) => [
      ...prev,
      ...(["Ascendente", "Descendente"] as const).map((cycle) => ({
        reference,
        indicated: null,
        uncertainty: null,
        signal: null,
        phase,
        cycle,
      })),
    ]);
    setCustom("");
  }
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!instrument || !result) return;
    if (demo) {
      toast.info("Acesse sua conta para guardar a calibração.");
      return;
    }
    setBusy(true);
    try {
      const c = await save({
        data: {
          ...meta,
          instrument_id: instrument.id,
          points: points.map((p) => ({
            ...p,
            indicated: p.indicated ?? 0,
            uncertainty: p.uncertainty ?? 0,
          })),
        },
      });
      await refresh();
      toast.success(`Calibração registrada: ${c.result}.`);
      await navigate({ to: "/certificados", search: { id: c.id } });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Não foi possível registrar.");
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
        <Button
          variant="outline"
          onClick={() =>
            downloadCSV(
              "calibracoes.csv",
              ["Certificado", "TAG", "Data", "Executante", "Resultado"],
              calibrations.map((c) => [
                c.certificate_number,
                c.snapshot.tag,
                c.execution_date,
                c.technician,
                c.result,
              ]),
            )
          }
        >
          <Download />
          Exportar histórico
        </Button>
      </PageHeading>
      <div className="form-panel">
        <div className="section-head">
          <h2>
            <SlidersHorizontal size={16} className="inline mr-2 text-primary" />
            Nova calibração
          </h2>
          <span className="text-xs text-muted-foreground">01 / Identificação do instrumento</span>
        </div>
        <Field label="Instrumento / TAG">
          <select value={tag} onChange={(e) => select(e.target.value)}>
            <option value="">Selecione um instrumento</option>
            {instruments.map((i) => (
              <option value={i.tag} key={i.id}>
                {i.tag} · {i.description}
              </option>
            ))}
          </select>
        </Field>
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
              <div className="section-head">
                <h2>02 / Condições e rastreabilidade</h2>
              </div>
              <div className="calibration-meta">
                {(
                  [
                    { key: "execution_date", label: "Data de execução *", type: "date" },
                    { key: "technician", label: "Profissional executante *", type: "text" },
                    { key: "company", label: "Empresa executante *", type: "text" },
                    { key: "client", label: "Cliente *", type: "text" },
                    { key: "standard", label: "Padrão utilizado / certificado *", type: "text" },
                    { key: "traceability", label: "Rastreabilidade metrológica *", type: "text" },
                    { key: "procedure", label: "Procedimento utilizado *", type: "text" },
                    {
                      key: "ambient_temperature",
                      label: "Temperatura ambiente (°C)",
                      type: "text",
                    },
                    { key: "humidity", label: "Umidade relativa (%)", type: "text" },
                  ] as const
                ).map((f) => (
                  <Field label={f.label} key={f.key}>
                    <input
                      required={f.label.includes("*")}
                      type={f.type}
                      {...(f.type === "date" ? { max: today } : {})}
                      value={meta[f.key]}
                      onChange={(e) => setMeta((m) => ({ ...m, [f.key]: e.target.value }))}
                    />
                  </Field>
                ))}
              </div>
              <div className="section-head">
                <h2>03 / Medições e avaliação</h2>
                <Button variant="outline" type="button" size="sm" onClick={addPhase}>
                  <Plus />
                  Após ajuste
                </Button>
              </div>
              <div className="flex flex-wrap gap-3 mb-4">
                <div className="flex gap-1">
                  {(["As Found", "As Left"] as const)
                    .filter((ph) => ph === "As Found" || points.some((p) => p.phase === ph))
                    .map((ph) => (
                      <Button
                        key={ph}
                        type="button"
                        size="sm"
                        variant={phase === ph ? "default" : "outline"}
                        onClick={() => setPhase(ph)}
                      >
                        {ph === "As Found" ? "Antes do ajuste · As Found" : "Após ajuste · As Left"}
                      </Button>
                    ))}
                </div>
                <div className="flex gap-1">
                  {(["Ascendente", "Descendente"] as const).map((c) => (
                    <Button
                      key={c}
                      type="button"
                      size="sm"
                      variant={cycle === c ? "secondary" : "ghost"}
                      onClick={() => setCycle(c)}
                    >
                      {c}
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
                      {points
                        .map((p, index) => ({ p, index }))
                        .filter(({ p }) => p.phase === phase && p.cycle === cycle)
                        .sort((a, b) =>
                          cycle === "Ascendente"
                            ? a.p.reference - b.p.reference
                            : b.p.reference - a.p.reference,
                        )
                        .map(({ p, index }) => {
                          const ev = evaluatePoint(p, instrument);
                          return (
                            <tr key={index}>
                              <td>
                                {(
                                  ((p.reference - instrument.range_min) /
                                    (instrument.range_max - instrument.range_min)) *
                                  100
                                ).toFixed(0)}
                                %
                              </td>
                              <td className="font-mono">{Number(p.reference.toFixed(6))}</td>
                              <td>
                                <input
                                  className="point-input"
                                  aria-label={`Indicado ${phase} ${cycle} ${p.reference}`}
                                  type="number"
                                  step="any"
                                  value={p.indicated ?? ""}
                                  onChange={(e) => update(index, "indicated", e.target.value)}
                                />
                              </td>
                              <td>
                                <input
                                  className="point-input"
                                  aria-label={`Incerteza ${phase} ${cycle} ${p.reference}`}
                                  type="number"
                                  step="any"
                                  min="0"
                                  value={p.uncertainty ?? ""}
                                  onChange={(e) => update(index, "uncertainty", e.target.value)}
                                />
                              </td>
                              {instrument.output_signal === "4–20 mA" && (
                                <>
                                  <td className="font-mono">
                                    {expectedSignal(
                                      p.reference,
                                      instrument.range_min,
                                      instrument.range_max,
                                    ).toFixed(3)}
                                  </td>
                                  <td>
                                    <input
                                      className="point-input"
                                      aria-label={`Sinal ${phase} ${cycle} ${p.reference}`}
                                      type="number"
                                      step="any"
                                      value={p.signal ?? ""}
                                      onChange={(e) => update(index, "signal", e.target.value)}
                                    />
                                  </td>
                                </>
                              )}
                              <td className="font-mono">{ev ? ev.percent.toFixed(3) : "—"}</td>
                              <td>
                                <span
                                  className={`status-badge ${!ev ? "status-neutral" : ev.approved ? "status-success" : "status-danger"}`}
                                >
                                  {ev ? (ev.approved ? "Aprovado" : "Reprovado") : "Pendente"}
                                </span>
                              </td>
                            </tr>
                          );
                        })}
                    </tbody>
                  </table>
                </div>
              </div>
              <div className="flex items-center gap-2 mt-3 no-print">
                <input
                  className="point-input"
                  aria-label="Ponto adicional em porcentagem"
                  type="number"
                  min="0"
                  max="100"
                  placeholder="% da faixa"
                  value={custom}
                  onChange={(e) => setCustom(e.target.value)}
                />
                <Button type="button" variant="ghost" size="sm" onClick={addCustom}>
                  <Plus />
                  Adicionar ponto
                </Button>
              </div>
              <div className="form-section-title">Observações técnicas</div>
              <Field label="Observações / ajuste realizado">
                <textarea
                  rows={3}
                  value={meta.observations}
                  onChange={(e) => setMeta((m) => ({ ...m, observations: e.target.value }))}
                />
              </Field>
              <div className="decision-band">
                <div>
                  <strong>Regra de decisão: |erro| + U ≤ tolerância</strong>
                  <p>
                    Base: amplitude da faixa (span). Incerteza expandida informada na unidade de
                    engenharia.
                  </p>
                  <p>
                    {points.filter((p) => p.indicated !== null && p.uncertainty !== null).length} /{" "}
                    {points.length} medições preenchidas · {result?.result ?? "Avaliação pendente"}
                  </p>
                </div>
                {demo ? (
                  <Button asChild>
                    <Link to="/auth">
                      Entrar para registrar <ArrowRight />
                    </Link>
                  </Button>
                ) : (
                  <Button type="submit" disabled={!result || busy}>
                    <CheckCheck />
                    {busy ? "Registrando..." : "Validar e registrar"}
                  </Button>
                )}
              </div>
            </>
          )}
        </form>
        <div className="form-section-title">Histórico de calibrações</div>
        <div className="table-frame">
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Certificado</th>
                  <th>Instrumento</th>
                  <th>Data</th>
                  <th>Executante</th>
                  <th>Resultado</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {calibrations.slice(0, 10).map((c) => (
                  <tr key={c.id}>
                    <td className="tag-name">{c.certificate_number}</td>
                    <td>{c.snapshot.tag}</td>
                    <td>{dateLabel(c.execution_date)}</td>
                    <td>{c.technician}</td>
                    <td>
                      <span
                        className={`status-badge ${c.result === "Aprovado" ? "status-success" : "status-danger"}`}
                      >
                        {c.result}
                      </span>
                    </td>
                    <td>
                      <Button variant="ghost" size="icon" asChild title="Abrir certificado">
                        <Link to="/certificados" search={{ id: c.id }}>
                          <FileCheck2 />
                        </Link>
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {!calibrations.length && (
            <EmptyState
              title="Nenhuma calibração registrada"
              description="Os resultados validados aparecerão aqui."
            />
          )}
        </div>
      </div>
    </>
  );
}
