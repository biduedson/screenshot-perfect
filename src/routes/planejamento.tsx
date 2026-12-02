import { createFileRoute } from "@tanstack/react-router";
import { Instruments } from "@/components/workspace/instruments";
import { pageHead } from "@/lib/page-metadata";
export const Route = createFileRoute("/planejamento")({
  head: () =>
    pageHead(
      "Planejamento",
      "Planejamento e acompanhamento dos vencimentos de calibração industrial.",
    ),
  component: () => <Instruments planning />,
});
