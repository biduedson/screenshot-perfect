import type { Dispatch, SetStateAction } from "react";
import { Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { EmptyState, Field } from "@/components/shared/primitives";
import { VARIABLES, type Instrument } from "@/features/calibration/model";
import type { InstrumentForm } from "./instrument-form-data";

export function InstrumentFormDialog({
  open,
  onOpenChange,
  editId,
  demo,
  busy,
  form,
  setForm,
  onSubmit,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editId: string | undefined;
  demo: boolean;
  busy: boolean;
  form: InstrumentForm;
  setForm: Dispatch<SetStateAction<InstrumentForm>>;
  onSubmit: (event: React.FormEvent) => void;
}) {
  function change<K extends keyof InstrumentForm>(key: K, value: InstrumentForm[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{editId ? "Editar instrumento" : "Novo instrumento"}</DialogTitle>
          <DialogDescription>Identificação e parâmetros técnicos do instrumento.</DialogDescription>
        </DialogHeader>
        {demo ? (
          <EmptyState
            title="Acesse seu workspace"
            description="Entre na sua conta para cadastrar e guardar instrumentos reais."
            action={
              <Button asChild>
                <Link to="/auth" onClick={() => onOpenChange(false)}>
                  Entrar ou criar conta
                </Link>
              </Button>
            }
          />
        ) : (
          <form onSubmit={onSubmit}>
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
              ).map((field) => (
                <Field key={field.key} label={field.label}>
                  <input
                    value={form[field.key]}
                    onChange={(event) => change(field.key, event.target.value)}
                    required={["tag", "description", "area"].includes(field.key)}
                  />
                </Field>
              ))}
              <Field label="Variável de processo *">
                <select
                  value={form.variable}
                  onChange={(event) =>
                    change("variable", event.target.value as Instrument["variable"])
                  }
                >
                  {VARIABLES.map((variable) => (
                    <option key={variable}>{variable}</option>
                  ))}
                </select>
              </Field>
              <Field label="Unidade de engenharia *">
                <input
                  required
                  value={form.unit}
                  onChange={(event) => change("unit", event.target.value)}
                />
              </Field>
              {(
                [
                  { key: "range_min", label: "Início da faixa", min: undefined },
                  { key: "range_max", label: "Fim da faixa", min: undefined },
                  { key: "tolerance", label: "Tolerância (% do span)", min: 0.001 },
                  { key: "frequency_months", label: "Periodicidade (meses)", min: 1 },
                ] as const
              ).map((field) => (
                <Field key={field.key} label={field.label}>
                  <input
                    type="number"
                    required
                    step={field.key === "frequency_months" ? 1 : "any"}
                    {...(field.min !== undefined ? { min: field.min } : {})}
                    value={form[field.key]}
                    onChange={(event) => change(field.key, Number(event.target.value))}
                  />
                </Field>
              ))}
              <Field label="Sinal de saída">
                <select
                  value={form.output_signal}
                  onChange={(event) => change("output_signal", event.target.value)}
                >
                  <option>4–20 mA</option>
                  <option>Digital</option>
                  <option>Analógico</option>
                </select>
              </Field>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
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
  );
}
