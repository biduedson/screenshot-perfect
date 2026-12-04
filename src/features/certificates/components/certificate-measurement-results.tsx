import { evaluatePoint, type Calibration } from "@/features/calibration/model";

export function CertificateMeasurementResults({ calibration }: { calibration: Calibration }) {
  return (
    <>
      <h2>03 / Resultados das medições</h2>
      <div className="table-scroll">
        <table className="data-table">
          <thead>
            <tr>
              <th>Etapa / ciclo</th>
              <th>Referência</th>
              <th>Indicado</th>
              <th>Erro absoluto</th>
              <th>Erro %</th>
              <th>U</th>
              <th>Resultado</th>
            </tr>
          </thead>
          <tbody>
            {calibration.points.map((point, index) => {
              const evaluation = evaluatePoint(point, calibration.snapshot);
              return (
                <tr key={index}>
                  <td>
                    {point.phase} · {point.cycle === "Ascendente" ? "↑" : "↓"}
                  </td>
                  <td>{point.reference.toFixed(3)}</td>
                  <td>{point.indicated?.toFixed(3)}</td>
                  <td>{evaluation?.error.toFixed(3)}</td>
                  <td>{evaluation?.percent.toFixed(3)}</td>
                  <td>{point.uncertainty?.toFixed(3)}</td>
                  <td>{evaluation?.approved ? "Aprovado" : "Reprovado"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <small>
        Referência, indicação, erro absoluto e U na unidade {calibration.snapshot.unit}. Erro
        percentual calculado sobre o span.
      </small>
    </>
  );
}
