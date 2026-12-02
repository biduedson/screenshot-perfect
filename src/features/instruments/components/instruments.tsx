import { useState } from "react";
import { Link, useSearch } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import {
  Plus,
  Search,
  Download,
  SlidersHorizontal,
  MoreHorizontal,
  Pencil,
  Trash2,
  History,
  Gauge,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import { useWorkspace } from "@/features/calibration/context";
import { VARIABLES, getStatus, dateLabel, type Instrument } from "@/features/calibration/model";
import { saveInstrument, removeInstrument } from "@/features/calibration/workspace.functions";
import {
  PageHeading,
  VariableLabel,
  StatusBadge,
  EmptyState,
  Field,
  downloadCSV,
} from "@/components/shared/primitives";
const initial = {
  tag: "",
  description: "",
  manufacturer: "",
  model: "",
  serial_number: "",
  location: "",
  area: "",
  variable: "Pressão" as Instrument["variable"],
  range_min: 0,
  range_max: 10,
  unit: "bar",
  output_signal: "4–20 mA",
  tolerance: 0.5,
  frequency_months: 12,
  technician: "",
};
export function Instruments({ planning = false }: { planning?: boolean }) {
  const search = useSearch({ strict: false }) as { q?: string };
  const { instruments, calibrations, demo, today, refresh } = useWorkspace();
  const [q, setQ] = useState(search.q ?? "");
  const [variable, setVariable] = useState("Todas as variáveis");
  const [status, setStatus] = useState("Todas as situações");
  const [area, setArea] = useState("Todas as áreas");
  const [form, setForm] = useState<typeof initial>(initial);
  const [editId, setEditId] = useState<string | undefined>();
  const [open, setOpen] = useState(false);
  const [detail, setDetail] = useState<Instrument | null>(null);
  const [busy, setBusy] = useState(false);
  const [page, setPage] = useState(0);
  const save = useServerFn(saveInstrument);
  const remove = useServerFn(removeInstrument);
  const filtered = instruments
    .filter(
      (i) =>
        (!q || `${i.tag} ${i.description}`.toLowerCase().includes(q.toLowerCase())) &&
        (variable === "Todas as variáveis" || i.variable === variable) &&
        (area === "Todas as áreas" || i.area === area) &&
        (status === "Todas as situações" || getStatus(i, today) === status),
    )
    .sort((a, b) =>
      planning
        ? (a.next_calibration ?? "9999").localeCompare(b.next_calibration ?? "9999")
        : a.tag.localeCompare(b.tag),
    );
  const visible = filtered.slice(page * 8, page * 8 + 8);
  function edit(i?: Instrument) {
    if (i) {
      setForm({ ...i });
      setEditId(i.id);
    } else {
      setForm({ ...initial });
      setEditId(undefined);
    }
    setOpen(true);
  }
  function change<K extends keyof typeof initial>(k: K, v: (typeof initial)[K]) {
    setForm((f) => ({ ...f, [k]: v }));
  }
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (demo) return;
    setBusy(true);
    try {
      await save({ data: { ...(editId ? { id: editId } : {}), instrument: form } });
      await refresh();
      setOpen(false);
      toast.success("Instrumento salvo com sucesso.");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Não foi possível salvar.");
    } finally {
      setBusy(false);
    }
  }
  function exportData() {
    downloadCSV(
      planning ? "planejamento.csv" : "instrumentos.csv",
      [
        "TAG",
        "Descrição",
        "Área",
        "Variável",
        "Faixa inicial",
        "Faixa final",
        "Unidade",
        "Tolerância % span",
        "Última calibração",
        "Próxima calibração",
        "Situação",
      ],
      filtered.map((i) => [
        i.tag,
        i.description,
        i.area,
        i.variable,
        i.range_min,
        i.range_max,
        i.unit,
        i.tolerance,
        i.last_calibration,
        i.next_calibration,
        getStatus(i, today),
      ]),
    );
  }
  return (
    <>
      <PageHeading
        title={planning ? "Planejamento de calibrações" : "Instrumentos"}
        subtitle={
          planning
            ? "Priorize vencimentos e mantenha seu plano em dia."
            : "Seu inventário técnico, organizado em um só lugar."
        }
      >
        <Button variant="outline" onClick={exportData}>
          <Download />
          Exportar
        </Button>
        <Button onClick={() => edit()}>
          <Plus />
          Novo instrumento
        </Button>
      </PageHeading>
      <div className="filterbar">
        <div className="field-search">
          <Search />
          <input
            aria-label="Buscar por TAG ou descrição"
            placeholder="Buscar por TAG ou descrição..."
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(0);
            }}
          />
        </div>
        <select
          aria-label="Filtrar variável"
          value={variable}
          onChange={(e) => {
            setVariable(e.target.value);
            setPage(0);
          }}
        >
          <option>Todas as variáveis</option>
          {VARIABLES.map((v) => (
            <option key={v}>{v}</option>
          ))}
        </select>
        <select
          aria-label="Filtrar situação"
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(0);
          }}
        >
          <option>Todas as situações</option>
          {["Em dia", "Próximo do vencimento", "Vencido", "Sem calibração", "Reprovado"].map(
            (v) => (
              <option key={v}>{v}</option>
            ),
          )}
        </select>
        <select
          aria-label="Filtrar área"
          value={area}
          onChange={(e) => {
            setArea(e.target.value);
            setPage(0);
          }}
        >
          <option>Todas as áreas</option>
          {[...new Set(instruments.map((i) => i.area))].map((a) => (
            <option key={a}>{a}</option>
          ))}
        </select>
      </div>
      <div className="section-head">
        <h2>
          {planning ? "Cronograma de instrumentos" : "Inventário de instrumentos"}{" "}
          <span className="count">{filtered.length} registros</span>
        </h2>
        <SlidersHorizontal size={15} className="text-muted-foreground" />
      </div>
      <div className="table-frame">
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>TAG / Instrumento</th>
                <th>Variável</th>
                <th>Área industrial</th>
                <th>Faixa de medição</th>
                <th>Vencimento</th>
                <th>Situação</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {visible.map((i) => (
                <tr key={i.id}>
                  <td>
                    <Button
                      variant="link"
                      className="tag-name h-auto p-0"
                      onClick={() => setDetail(i)}
                    >
                      {i.tag}
                    </Button>
                    <div className="instrument-desc">{i.description}</div>
                  </td>
                  <td>
                    <VariableLabel variable={i.variable} />
                  </td>
                  <td>{i.area}</td>
                  <td>
                    {i.range_min} a {i.range_max} {i.unit}
                  </td>
                  <td>{dateLabel(i.next_calibration)}</td>
                  <td>
                    <StatusBadge instrument={i} />
                  </td>
                  <td>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" aria-label={`Opções ${i.tag}`}>
                          <MoreHorizontal />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent>
                        <DropdownMenuItem onClick={() => setDetail(i)}>
                          <History />
                          Detalhes e histórico
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                          <Link to="/calibracoes" search={{ tag: i.tag }}>
                            <Gauge />
                            Calibrar instrumento
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => edit(i)}>
                          <Pencil />
                          Editar instrumento
                        </DropdownMenuItem>
                        {!demo && (
                          <DropdownMenuItem
                            onClick={() => {
                              if (
                                window.confirm(`Excluir ${i.tag}? Esta ação não pode ser desfeita.`)
                              )
                                void remove({ data: i.id })
                                  .then(() => refresh())
                                  .then(() => toast.success("Instrumento excluído."))
                                  .catch((e) => toast.error(e.message));
                            }}
                          >
                            <Trash2 />
                            Excluir instrumento
                          </DropdownMenuItem>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!filtered.length && (
          <EmptyState
            title={
              instruments.length ? "Nenhum instrumento encontrado" : "Seu inventário começa aqui"
            }
            description={
              instruments.length
                ? "Tente ajustar os filtros."
                : "Cadastre o primeiro instrumento para iniciar seu plano de calibração."
            }
            action={
              <Button onClick={() => edit()}>
                <Plus />
                Cadastrar instrumento
              </Button>
            }
          />
        )}
        <div className="table-foot">
          <span>
            {filtered.length
              ? `${page * 8 + 1}–${Math.min((page + 1) * 8, filtered.length)} de ${filtered.length}`
              : "0 registros"}
          </span>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page === 0}
              onClick={() => setPage((p) => p - 1)}
            >
              Anterior
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={(page + 1) * 8 >= filtered.length}
              onClick={() => setPage((p) => p + 1)}
            >
              Próxima
            </Button>
          </div>
        </div>
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editId ? "Editar instrumento" : "Novo instrumento"}</DialogTitle>
            <DialogDescription>
              Identificação e parâmetros técnicos do instrumento.
            </DialogDescription>
          </DialogHeader>
          {demo ? (
            <EmptyState
              title="Acesse seu workspace"
              description="Entre na sua conta para cadastrar e guardar instrumentos reais."
              action={
                <Button asChild>
                  <Link to="/auth" onClick={() => setOpen(false)}>
                    Entrar ou criar conta
                  </Link>
                </Button>
              }
            />
          ) : (
            <form onSubmit={submit}>
              <div className="form-grid">
                {(
                  [
                    { key: "tag", label: "TAG / KKS *" },
                    { key: "description", label: "Descrição *" },
                    { key: "manufacturer", label: "Fabricante" },
                    { key: "model", label: "Modelo" },
                    { key: "serial_number", label: "Número de série" },
                    { key: "location", label: "Localização" },
                    { key: "area", label: "Área industrial *" },
                    { key: "technician", label: "Responsável técnico" },
                  ] as const
                ).map((f) => (
                  <Field key={f.key} label={f.label}>
                    <input
                      value={form[f.key]}
                      onChange={(e) => change(f.key, e.target.value)}
                      required={["tag", "description", "area"].includes(f.key)}
                    />
                  </Field>
                ))}
                <Field label="Variável de processo *">
                  <select
                    value={form.variable}
                    onChange={(e) => change("variable", e.target.value as Instrument["variable"])}
                  >
                    {VARIABLES.map((v) => (
                      <option key={v}>{v}</option>
                    ))}
                  </select>
                </Field>
                <Field label="Unidade de engenharia *">
                  <input
                    required
                    value={form.unit}
                    onChange={(e) => change("unit", e.target.value)}
                  />
                </Field>
                {(
                  [
                    { key: "range_min", label: "Início da faixa", min: undefined },
                    { key: "range_max", label: "Fim da faixa", min: undefined },
                    { key: "tolerance", label: "Tolerância (% do span)", min: 0.001 },
                    { key: "frequency_months", label: "Periodicidade (meses)", min: 1 },
                  ] as const
                ).map((f) => (
                  <Field key={f.key} label={f.label}>
                    <input
                      type="number"
                      required
                      step={f.key === "frequency_months" ? 1 : "any"}
                      {...(f.min !== undefined ? { min: f.min } : {})}
                      value={form[f.key]}
                      onChange={(e) => change(f.key, Number(e.target.value))}
                    />
                  </Field>
                ))}
                <Field label="Sinal de saída">
                  <select
                    value={form.output_signal}
                    onChange={(e) => change("output_signal", e.target.value)}
                  >
                    <option>4–20 mA</option>
                    <option>Digital</option>
                    <option>Analógico</option>
                  </select>
                </Field>
              </div>
              <div className="flex justify-end gap-2 mt-6">
                <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                  Cancelar
                </Button>
                <Button disabled={busy} type="submit">
                  {busy ? "Salvando..." : "Salvar instrumento"}
                </Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>
      <Dialog
        open={!!detail}
        onOpenChange={(v) => {
          if (!v) setDetail(null);
        }}
      >
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {detail?.tag} · {detail?.description}
            </DialogTitle>
            <DialogDescription>Dados técnicos e histórico de calibração.</DialogDescription>
          </DialogHeader>
          {detail && (
            <>
              <div className="details-grid">
                {[
                  ["Fabricante / modelo", `${detail.manufacturer} ${detail.model}`],
                  ["Número de série", detail.serial_number],
                  ["Localização", detail.location],
                  ["Área", detail.area],
                  ["Faixa", `${detail.range_min} a ${detail.range_max} ${detail.unit}`],
                  ["Sinal", detail.output_signal],
                  ["Tolerância", `${detail.tolerance}% do span`],
                  ["Periodicidade", `${detail.frequency_months} meses`],
                  ["Responsável", detail.technician],
                  ["Última calibração", dateLabel(detail.last_calibration)],
                  ["Próxima calibração", dateLabel(detail.next_calibration)],
                ].map(([k, v]) => (
                  <div key={k}>
                    <small>{k}</small>
                    {v || "—"}
                  </div>
                ))}
              </div>
              <h3 className="form-section-title">Histórico de calibração</h3>
              {calibrations
                .filter((c) => c.instrument_id === detail.id)
                .map((c) => (
                  <div
                    key={c.id}
                    className="flex justify-between items-center py-3 border-b border-border"
                  >
                    <div>
                      <strong className="text-xs">{c.certificate_number}</strong>
                      <p className="text-xs text-muted-foreground mt-1">
                        {dateLabel(c.execution_date)} · {c.result}
                      </p>
                    </div>
                    <Button variant="link" asChild>
                      <Link
                        to="/certificados"
                        search={{ id: c.id }}
                        onClick={() => setDetail(null)}
                      >
                        Certificado
                      </Link>
                    </Button>
                  </div>
                ))}
              {!calibrations.some((c) => c.instrument_id === detail.id) && (
                <p className="text-sm text-muted-foreground">Ainda não há registros.</p>
              )}
              <Button asChild className="mt-4">
                <Link
                  to="/calibracoes"
                  search={{ tag: detail.tag }}
                  onClick={() => setDetail(null)}
                >
                  Iniciar calibração
                </Link>
              </Button>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
