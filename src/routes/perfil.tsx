import { createFileRoute } from "@tanstack/react-router";
import { ProfilePage } from "@/components/workspace/profile";
import { pageHead } from "@/lib/page-metadata";
export const Route = createFileRoute("/perfil")({
  head: () => pageHead("Meu perfil", "Perfil profissional e dados da empresa no INSTRUMETRIA PRO."),
  component: ProfilePage,
});
