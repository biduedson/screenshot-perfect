import { createFileRoute } from "@tanstack/react-router";
import { Dashboard } from "@/components/workspace/dashboard";
import { pageHead } from "@/lib/page-metadata";
export const Route = createFileRoute("/")({
  head: () =>
    pageHead(
      "Dashboard",
      "Visão gerencial dos instrumentos, indicadores e vencimentos de calibração industrial.",
    ),
  component: Dashboard,
});
