import { BrandMark } from "@/components/layout/brand-mark";
import { addMonths, dateLabel, type Calibration } from "@/features/calibration/model";
import {
  CertificateCalibrationChart,
  type CertificateCurvePoint,
} from "./certificate-calibration-chart";
import { CertificateMeasurementResults } from "./certificate-measurement-results";

export function CertificateDocument({
  calibration,
  demo,
  phase,
  curve,
}: {
  calibration: Calibration;
  demo: boolean;
  phase: string;
  curve: CertificateCurvePoint[];
}) {
  const instrument = calibration.snapshot;

  return (
    <article className="certificate">
      <div className="certificate-head">
        <div className="flex items-center gap-3 text-primary">
          <BrandMark />
          <div>
            <h1>INSTRUMETRIA PRO</h1>
            <small>TECNOLOGIA · PRECISÃO · GESTÃO</small>
          </div>
        </div>
        <div>
          <strong className="text-sm">CERTIFICADO DE CALIBRAÇÃO</strong>
          <p className="font-mono text-primary mt-2">{calibration.certificate_number}</p>
        </div>
      </div>
      {demo && (
        <div className="status-badge status-warning mb-5">
          DEMONSTRAÇÃO — SEM VALIDADE METROLÓGICA
        </div>
      )}

      <CertificateMetadata calibration={calibration} />
      <h2>01 / Identificação do instrumento</h2>
      <div className="certificate-meta">
        {[
          ["TAG / KKS", instrument.tag],
          ["Descrição", instrument.description],
          ["Fabricante / modelo", `${instrument.manufacturer} / ${instrument.model}`],
          ["Número de série", instrument.serial_number],
          ["Localização / área", `${instrument.location} / ${instrument.area}`],
          ["Variável / sinal", `${instrument.variable} / ${instrument.output_signal}`],
          [
            "Faixa de medição",
            `${instrument.range_min} a ${instrument.range_max} ${instrument.unit}`,
          ],
          ["Tolerância admissível", `± ${instrument.tolerance}% do span`],
        ].map(([label, value]) => (
          <div key={label}>
            <span>{label}</span>
            {value || "Não informado"}
          </div>
        ))}
      </div>

      <h2>02 / Padrões e condições ambientais</h2>
      <div className="certificate-meta">
        {[
          ["Padrão / certificado", calibration.standard],
          ["Rastreabilidade metrológica", calibration.traceability],
          [
            "Temperatura ambiente",
            calibration.ambient_temperature || "Não aplicável / não informado",
          ],
          ["Umidade relativa", calibration.humidity || "Não aplicável / não informado"],
        ].map(([label, value]) => (
          <div key={label}>
            <span>{label}</span>
            {value}
          </div>
        ))}
      </div>

      <CertificateMeasurementResults calibration={calibration} />
      <CertificateCalibrationChart calibration={calibration} phase={phase} curve={curve} />
      <CertificateDecision calibration={calibration} />
    </article>
  );
}

function CertificateMetadata({ calibration }: { calibration: Calibration }) {
  return (
    <div className="certificate-meta">
      {[
        ["Empresa executante", calibration.company],
        ["Cliente", calibration.client],
        ["Executante", calibration.technician],
        ["Data de execução", dateLabel(calibration.execution_date)],
        [
          "Vencimento previsto",
          dateLabel(addMonths(calibration.execution_date, calibration.snapshot.frequency_months)),
        ],
        ["Procedimento", calibration.procedure],
      ].map(([label, value]) => (
        <div key={label}>
          <span>{label}</span>
          {value || "Não informado"}
        </div>
      ))}
    </div>
  );
}

function CertificateDecision({ calibration }: { calibration: Calibration }) {
  return (
    <>
      <h2>05 / Regra de decisão e avaliação</h2>
      <p className="text-xs leading-6">
        Aprovado quando |erro| + U ≤ tolerância em todos os pontos da etapa final. U é a incerteza
        expandida fornecida pelo executante. A etapa As Left, quando existente, define a decisão
        final. A incerteza não é estimada automaticamente.
      </p>
      <p className="mt-3">
        <span
          className={`status-badge ${calibration.result === "Aprovado" ? "status-success" : "status-danger"}`}
        >
          {calibration.result}
        </span>
      </p>
      <h2>Observações técnicas</h2>
      <p className="text-xs leading-6">
        {calibration.observations || "Sem observações adicionais."}
      </p>
      <div className="certificate-meta mt-10">
        <div className="border-t border-border pt-3">
          {calibration.technician}
          <span>Profissional executante / assinatura</span>
        </div>
        <div className="border-t border-border pt-3">
          Aprovação técnica<span>Nome / assinatura</span>
        </div>
      </div>
      <p className="text-[9px] text-muted-foreground mt-6 leading-5">
        Este certificado não constitui declaração de acreditação ou de conformidade normativa. A
        rastreabilidade, a incerteza e a aprovação técnica são responsabilidade da empresa
        executante. A assinatura deve ser realizada após revisão.{" "}
        {calibration.result === "Reprovado"
          ? "Instrumento reprovado: a data prevista não autoriza uso nem renova sua validade."
          : ""}
      </p>
    </>
  );
}
