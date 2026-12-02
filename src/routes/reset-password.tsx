import { createFileRoute } from "@tanstack/react-router";
import { ResetPassword } from "@/features/auth/components/auth";
import { pageHead } from "@/lib/page-metadata";
export const Route = createFileRoute("/reset-password")({
  head: () => pageHead("Redefinir senha", "Recuperação segura do acesso ao INSTRUMETRIA PRO."),
  component: ResetPassword,
});
