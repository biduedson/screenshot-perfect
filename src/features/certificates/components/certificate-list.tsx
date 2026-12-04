import { Link } from "@tanstack/react-router";
import { FileCheck2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { dateLabel, type Calibration } from "@/features/calibration/model";

export function CertificateList({
  calibrations,
  onSelect,
}: {
  calibrations: Calibration[];
  onSelect: (id: string) => void;
}) {
  return (
    <div className="table-frame">
      <div className="table-scroll">
        <table className="data-table">
          <thead>
            <tr>
              <th>Número do certificado</th>
              <th>Instrumento</th>
              <th>Data de execução</th>
              <th>Resultado</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {calibrations.map((calibration) => (
              <tr key={calibration.id}>
                <td className="tag-name">{calibration.certificate_number}</td>
                <td>
                  {calibration.snapshot.tag} · {calibration.snapshot.variable}
                </td>
                <td>{dateLabel(calibration.execution_date)}</td>
                <td>
                  <span
                    className={`status-badge ${calibration.result === "Aprovado" ? "status-success" : "status-danger"}`}
                  >
                    {calibration.result}
                  </span>
                </td>
                <td>
                  <Button variant="ghost" size="sm" onClick={() => onSelect(calibration.id)}>
                    <FileCheck2 />
                    Visualizar
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
