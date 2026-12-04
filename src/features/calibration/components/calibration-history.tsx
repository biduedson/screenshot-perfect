import { Link } from "@tanstack/react-router";
import { FileCheck2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/shared/primitives";
import { dateLabel, type Calibration } from "@/features/calibration/model";

export function CalibrationHistory({ calibrations }: { calibrations: Calibration[] }) {
  return (
    <>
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
              {calibrations.slice(0, 10).map((calibration) => (
                <tr key={calibration.id}>
                  <td className="tag-name">{calibration.certificate_number}</td>
                  <td>{calibration.snapshot.tag}</td>
                  <td>{dateLabel(calibration.execution_date)}</td>
                  <td>{calibration.technician}</td>
                  <td>
                    <span
                      className={`status-badge ${calibration.result === "Aprovado" ? "status-success" : "status-danger"}`}
                    >
                      {calibration.result}
                    </span>
                  </td>
                  <td>
                    <Button variant="ghost" size="icon" asChild title="Abrir certificado">
                      <Link to="/certificados" search={{ id: calibration.id }}>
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
    </>
  );
}
