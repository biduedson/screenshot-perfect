import { useState } from "react";
import { Link, useSearch } from "@tanstack/react-router";
import { ArrowLeft, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useWorkspace } from "@/features/calibration/context";
import { evaluatePoint } from "@/features/calibration/model";
import { PageHeading, EmptyState } from "@/components/shared/primitives";
import { ExportButton } from "@/components/shared/export-button";
import { calibrationReport } from "@/features/exports/reports";
import { CertificateDocument } from "./certificate-document";
import { CertificateList } from "./certificate-list";

export function Certificates() {
  const { calibrations, demo } = useWorkspace();
  const search = useSearch({ strict: false }) as { id?: string };
  const [id, setId] = useState(search.id ?? "");
  const calibration = calibrations.find((item) => item.id === id);
  const phase: "As Found" | "As Left" = calibration?.points.some(
    (point) => point.phase === "As Left",
  )
    ? "As Left"
    : "As Found";
  const curve =
    calibration?.points
      .filter((point) => point.phase === phase && point.cycle === "Ascendente")
      .sort((a, b) => a.reference - b.reference)
      .map((point) => ({
        reference: point.reference,
        ascending: evaluatePoint(point, calibration.snapshot)?.percent ?? 0,
        descending:
          evaluatePoint(
            calibration.points.find(
              (candidate) =>
                candidate.phase === phase &&
                candidate.cycle === "Descendente" &&
                Math.abs(candidate.reference - point.reference) < 1e-6,
            ) ?? point,
            calibration.snapshot,
          )?.percent ?? 0,
      })) ?? [];

  return (
    <>
      <PageHeading
        title="Certificados de calibração"
        subtitle="Documentação técnica, rastreabilidade e resultados consolidados."
      >
        {calibration && (
          <ExportButton
            label="Exportar dados"
            report={{
              ...calibrationReport([calibration]),
              title: `Relatório do certificado ${calibration.certificate_number}`,
              filename: `certificado-${calibration.certificate_number.replace(/[^a-zA-Z0-9_-]/g, "-")}`,
            }}
          />
        )}
        {calibration && (
          <Button onClick={() => window.print()}>
            <Printer />
            Exportar PDF
          </Button>
        )}
      </PageHeading>

      <div className="filterbar no-print">
        <select
          aria-label="Selecionar certificado"
          value={id}
          onChange={(event) => setId(event.target.value)}
        >
          <option value="">Selecione um certificado</option>
          {calibrations.map((item) => (
            <option key={item.id} value={item.id}>
              {item.certificate_number} · {item.snapshot.tag}
            </option>
          ))}
        </select>
        {calibration && (
          <Button variant="ghost" onClick={() => setId("")}>
            <ArrowLeft />
            Todos os certificados
          </Button>
        )}
      </div>

      {calibration ? (
        <CertificateDocument calibration={calibration} demo={demo} phase={phase} curve={curve} />
      ) : calibrations.length ? (
        <CertificateList calibrations={calibrations} onSelect={setId} />
      ) : (
        <EmptyState
          title="Seus certificados aparecerão aqui"
          description="Registre uma calibração para gerar o primeiro certificado."
          action={
            <Button asChild>
              <Link to="/calibracoes">Nova calibração</Link>
            </Button>
          }
        />
      )}
    </>
  );
}
