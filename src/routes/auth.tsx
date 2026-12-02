import { createFileRoute } from "@tanstack/react-router";
import { AuthPage } from "@/features/auth/components/auth";
import { pageHead } from "@/lib/page-metadata";
export const Route = createFileRoute("/auth")({
  head: () =>
    pageHead(
      "Acesso ao workspace",
      "Acesso seguro ao seu workspace de gestão de calibração industrial.",
    ),
  component: AuthPage,
});
