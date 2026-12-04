import { useState } from "react";
import { useSearch } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useWorkspace } from "@/features/calibration/context";
import { getStatus, type Instrument } from "@/features/calibration/model";
import { removeInstrument, saveInstrument } from "@/features/calibration/workspace.functions";
import { PageHeading } from "@/components/shared/primitives";
import { ExportButton } from "@/components/shared/export-button";
import { inventoryReport } from "@/features/exports/reports";
import { InstrumentDetailDialog } from "./instrument-detail-dialog";
import { InstrumentFormDialog } from "./instrument-form-dialog";
import { initialInstrumentForm, type InstrumentForm } from "./instrument-form-data";
import { InstrumentFilters } from "./instrument-filters";
import { InstrumentTable } from "./instrument-table";

export function Instruments({ planning = false }: { planning?: boolean }) {
  const search = useSearch({ strict: false }) as { q?: string };
  const { instruments, calibrations, demo, today, refresh } = useWorkspace();
  const [query, setQuery] = useState(search.q ?? "");
  const [variable, setVariable] = useState("Todas as variáveis");
  const [status, setStatus] = useState("Todas as situações");
  const [area, setArea] = useState("Todas as áreas");
  const [form, setForm] = useState<InstrumentForm>({ ...initialInstrumentForm });
  const [editId, setEditId] = useState<string>();
  const [formOpen, setFormOpen] = useState(false);
  const [detail, setDetail] = useState<Instrument | null>(null);
  const [busy, setBusy] = useState(false);
  const [page, setPage] = useState(0);
  const save = useServerFn(saveInstrument);
  const remove = useServerFn(removeInstrument);

  const filtered = instruments
    .filter(
      (instrument) =>
        (!query ||
          `${instrument.tag} ${instrument.description}`
            .toLowerCase()
            .includes(query.toLowerCase())) &&
        (variable === "Todas as variáveis" || instrument.variable === variable) &&
        (area === "Todas as áreas" || instrument.area === area) &&
        (status === "Todas as situações" || getStatus(instrument, today) === status),
    )
    .sort((a, b) =>
      planning
        ? (a.next_calibration ?? "9999").localeCompare(b.next_calibration ?? "9999")
        : a.tag.localeCompare(b.tag),
    );
  const visible = filtered.slice(page * 8, page * 8 + 8);

  function edit(instrument?: Instrument) {
    setForm(instrument ? { ...instrument } : { ...initialInstrumentForm });
    setEditId(instrument?.id);
    setFormOpen(true);
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (demo) return;
    setBusy(true);
    try {
      await save({ data: { ...(editId ? { id: editId } : {}), instrument: form } });
      await refresh();
      setFormOpen(false);
      toast.success("Instrumento salvo com sucesso.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Não foi possível salvar.");
    } finally {
      setBusy(false);
    }
  }

  async function removeById(id: string) {
    await remove({ data: id });
    await refresh();
  }

  function changeFilter(setter: (value: string) => void, value: string) {
    setter(value);
    setPage(0);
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
        <ExportButton
          report={inventoryReport(
            filtered,
            today,
            planning,
            [query ? `Busca: ${query}` : "", variable, status, area].filter(Boolean).join(" · "),
          )}
        />
        <Button onClick={() => edit()}>
          <Plus />
          Novo instrumento
        </Button>
      </PageHeading>

      <InstrumentFilters
        instruments={instruments}
        query={query}
        variable={variable}
        status={status}
        area={area}
        onQueryChange={(value) => changeFilter(setQuery, value)}
        onVariableChange={(value) => changeFilter(setVariable, value)}
        onStatusChange={(value) => changeFilter(setStatus, value)}
        onAreaChange={(value) => changeFilter(setArea, value)}
      />
      <InstrumentTable
        instruments={instruments}
        visible={visible}
        filteredCount={filtered.length}
        page={page}
        planning={planning}
        demo={demo}
        onPageChange={setPage}
        onDetail={setDetail}
        onEdit={edit}
        onRemove={removeById}
        onCreate={() => edit()}
      />
      <InstrumentFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        editId={editId}
        demo={demo}
        busy={busy}
        form={form}
        setForm={setForm}
        onSubmit={submit}
      />
      <InstrumentDetailDialog
        instrument={detail}
        calibrations={calibrations}
        onClose={() => setDetail(null)}
      />
    </>
  );
}
