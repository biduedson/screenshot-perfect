import { createFileRoute } from "@tanstack/react-router";
import { Instruments } from "@/features/instruments/components/instruments";
import { pageHead } from "@/lib/page-metadata";
export const Route = createFileRoute("/instrumentos")({
  validateSearch: (input: Record<string, unknown>): { q?: string } =>
    typeof input["q"] === "string" ? { q: input["q"] } : {},
  head: () =>
    pageHead(
      "Instrumentos",
      "Inventário técnico de instrumentos de pressão, temperatura, vazão e nível.",
    ),
  component: Instruments,
});
