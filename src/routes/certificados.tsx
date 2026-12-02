import { createFileRoute } from "@tanstack/react-router";
import { Certificates } from "@/features/certificates/components/certificates";
import { pageHead } from "@/lib/page-metadata";
export const Route = createFileRoute("/certificados")({
  validateSearch: (input: Record<string, unknown>): { id?: string } =>
    typeof input["id"] === "string" ? { id: input["id"] } : {},
  head: () =>
    pageHead(
      "Certificados",
      "Certificados de calibração com rastreabilidade, resultados e curvas de medição.",
    ),
  component: Certificates,
});
