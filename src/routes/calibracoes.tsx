import { createFileRoute } from "@tanstack/react-router";
import { Calibrations } from "@/features/calibration/components/calibrations";
import { pageHead } from "@/lib/page-metadata";
export const Route = createFileRoute("/calibracoes")({
  validateSearch: (input: Record<string, unknown>): { tag?: string } =>
    typeof input["tag"] === "string" ? { tag: input["tag"] } : {},
  head: () =>
    pageHead(
      "Calibrações",
      "Execução de calibrações industriais, erros, incertezas e avaliação dos resultados.",
    ),
  component: Calibrations,
});
