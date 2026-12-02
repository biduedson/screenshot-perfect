import { createFileRoute } from "@tanstack/react-router";
import { Manual } from "@/features/manual/components/manual";
import { pageHead } from "@/lib/page-metadata";
export const Route = createFileRoute("/manual")({
  head: () =>
    pageHead(
      "Manual técnico",
      "Manual de operação, critérios de calibração e limitações técnicas do INSTRUMETRIA PRO.",
    ),
  component: Manual,
});
