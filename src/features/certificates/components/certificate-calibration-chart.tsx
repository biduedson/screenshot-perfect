import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { Calibration } from "@/features/calibration/model";

export type CertificateCurvePoint = {
  reference: number;
  ascending: number;
  descending: number;
};

export function CertificateCalibrationChart({
  calibration,
  phase,
  curve,
}: {
  calibration: Calibration;
  phase: string;
  curve: CertificateCurvePoint[];
}) {
  return (
    <>
      <h2>04 / Curva de calibração · {phase}</h2>
      <div className="chart-wrap">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={curve} margin={{ left: 0, right: 20, top: 10, bottom: 10 }}>
            <CartesianGrid stroke="var(--chart-grid)" strokeDasharray="3 3" />
            <XAxis dataKey="reference" tick={{ fontSize: 10 }} />
            <YAxis tick={{ fontSize: 10 }} unit="%" />
            <Tooltip />
            <Legend wrapperStyle={{ fontSize: 10 }} />
            <Line
              isAnimationActive={false}
              type="linear"
              dataKey="ascending"
              name="Ascendente"
              stroke="var(--primary)"
              strokeWidth={2}
              dot={{ r: 3 }}
            />
            <Line
              isAnimationActive={false}
              type="linear"
              dataKey="descending"
              name="Descendente"
              stroke="var(--success)"
              strokeWidth={2}
              strokeDasharray="5 3"
              dot={{ r: 3 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <div className="certificate-meta">
        <div>
          <span>Histerese máxima (% span)</span>
          {Math.max(
            0,
            ...curve.map((point) => Math.abs(point.ascending - point.descending)),
          ).toFixed(3)}
          %
        </div>
        <div>
          <span>Maior |erro| + U (% span)</span>
          {calibration.max_error.toFixed(3)}%
        </div>
      </div>
    </>
  );
}
