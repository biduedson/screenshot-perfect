import { createFileRoute } from "@tanstack/react-router";
import { Reports } from "@/features/reports/components/reports";
import { pageHead } from "@/lib/page-metadata";
export const Route = createFileRoute("/relatorios")({
  head: () =>
    pageHead(
      "Relatórios e histórico",
      "Relatórios técnicos e histórico das calibrações industriais.",
    ),
  component: Reports,
});
