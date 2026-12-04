import type { Dispatch, SetStateAction } from "react";
import type { Calibration } from "@/features/calibration/model";
import { Field } from "@/components/shared/primitives";

export type CalibrationMetadata = Pick<
  Calibration,
  | "execution_date"
  | "technician"
  | "company"
  | "client"
  | "standard"
  | "traceability"
  | "procedure"
  | "ambient_temperature"
  | "humidity"
  | "observations"
>;

const fields = [
  { key: "execution_date", label: "Data de execução *", type: "date" },
  { key: "technician", label: "Profissional executante *", type: "text" },
  { key: "company", label: "Empresa executante *", type: "text" },
  { key: "client", label: "Cliente *", type: "text" },
  { key: "standard", label: "Padrão utilizado / certificado *", type: "text" },
  { key: "traceability", label: "Rastreabilidade metrológica *", type: "text" },
  { key: "procedure", label: "Procedimento utilizado *", type: "text" },
  { key: "ambient_temperature", label: "Temperatura ambiente (°C)", type: "text" },
  { key: "humidity", label: "Umidade relativa (%)", type: "text" },
] as const satisfies ReadonlyArray<{
  key: keyof CalibrationMetadata;
  label: string;
  type: "date" | "text";
}>;

export function CalibrationMetadataFields({
  meta,
  setMeta,
  today,
}: {
  meta: CalibrationMetadata;
  setMeta: Dispatch<SetStateAction<CalibrationMetadata>>;
  today: string;
}) {
  return (
    <>
      <div className="section-head">
        <h2>02 / Condições e rastreabilidade</h2>
      </div>
      <div className="calibration-meta">
        {fields.map((field) => (
          <Field label={field.label} key={field.key}>
            <input
              required={field.label.includes("*")}
              type={field.type}
              {...(field.type === "date" ? { max: today } : {})}
              value={meta[field.key]}
              onChange={(event) =>
                setMeta((current) => ({ ...current, [field.key]: event.target.value }))
              }
            />
          </Field>
        ))}
      </div>
    </>
  );
}
