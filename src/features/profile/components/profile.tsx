import { useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { UserRound, Save } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useWorkspace } from "@/features/calibration/context";
import { saveProfile } from "@/features/calibration/workspace.functions";
import { PageHeading, Field, EmptyState } from "@/components/shared/primitives";
export function ProfilePage() {
  const { user, profile, refresh } = useWorkspace();
  const [form, setForm] = useState({
    display_name: profile?.display_name ?? "",
    job_title: profile?.job_title ?? "",
    company: profile?.company ?? "",
  });
  const [busy, setBusy] = useState(false);
  const save = useServerFn(saveProfile);
  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      await save({ data: form });
      await refresh();
      toast.success("Perfil atualizado.");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Não foi possível salvar.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <PageHeading
        title="Meu perfil"
        subtitle="Sua identificação profissional e os dados da sua empresa."
      />
      {user ? (
        <div className="profile-panel">
          <div className="flex items-center gap-4 border-b border-border pb-6 mb-7">
            <div className="avatar">
              <UserRound size={20} />
            </div>
            <div>
              <strong>{profile?.display_name || "Meu perfil"}</strong>
              <p className="text-xs text-muted-foreground mt-1">{user.email}</p>
            </div>
          </div>
          <form onSubmit={submit}>
            <div className="form-grid">
              <Field label="Nome completo *" wide>
                <input
                  required
                  value={form.display_name}
                  onChange={(e) => setForm((f) => ({ ...f, display_name: e.target.value }))}
                />
              </Field>
              <Field label="Cargo">
                <input
                  value={form.job_title}
                  onChange={(e) => setForm((f) => ({ ...f, job_title: e.target.value }))}
                />
              </Field>
              <Field label="Empresa">
                <input
                  value={form.company}
                  onChange={(e) => setForm((f) => ({ ...f, company: e.target.value }))}
                />
              </Field>
            </div>
            <Button className="mt-6" disabled={busy} type="submit">
              <Save />
              {busy ? "Salvando..." : "Salvar perfil"}
            </Button>
          </form>
        </div>
      ) : (
        <EmptyState
          title="Seu perfil profissional"
          description="Acesse sua conta para guardar nome, cargo e empresa."
          action={
            <Button asChild>
              <Link to="/auth">Entrar ou criar conta</Link>
            </Button>
          }
        />
      )}
    </>
  );
}
