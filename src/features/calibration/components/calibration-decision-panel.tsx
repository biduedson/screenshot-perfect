import { Link } from "@tanstack/react-router";
import { ArrowRight, CheckCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Point } from "@/features/calibration/model";

export function CalibrationDecisionPanel({
  demo,
  busy,
  result,
  points,
}: {
  demo: boolean;
  busy: boolean;
  result: { result: string; max_error: number } | null;
  points: Point[];
}) {
  return (
    <div className="decision-band">
      <div>
        <strong>Regra de decisão: |erro| + U ≤ tolerância</strong>
        <p>
          Base: amplitude da faixa (span). Incerteza expandida informada na unidade de engenharia.
        </p>
        <p>
          {points.filter((point) => point.indicated !== null && point.uncertainty !== null).length}{" "}
          / {points.length} medições preenchidas · {result?.result ?? "Avaliação pendente"}
        </p>
      </div>
      {demo ? (
        <Button asChild>
          <Link to="/auth">
            Entrar para registrar <ArrowRight />
          </Link>
        </Button>
      ) : (
        <Button type="submit" disabled={!result || busy}>
          <CheckCheck />
          {busy ? "Registrando..." : "Validar e registrar"}
        </Button>
      )}
    </div>
  );
}
