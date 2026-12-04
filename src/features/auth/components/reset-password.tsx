import { useEffect, useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/shared/primitives";
import { useWorkspace } from "@/features/calibration/context";
import { supabase } from "@/integrations/supabase/client";

export function ResetPassword() {
  const { recovery } = useWorkspace();
  const [valid, setValid] = useState(false);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    setValid(recovery || window.location.hash.includes("type=recovery"));
  }, [recovery]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!valid) return;
    if (password !== confirm) {
      toast.error("As senhas não coincidem.");
      return;
    }

    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    setDone(true);
  }

  return (
    <div className="auth-panel">
      <h1>Redefinir senha</h1>
      {done ? (
        <>
          <p className="mt-4">Sua senha foi atualizada com sucesso.</p>
          <Button asChild>
            <Link to="/">Ir para o workspace</Link>
          </Button>
        </>
      ) : valid ? (
        <form onSubmit={submit}>
          <p className="mt-4">Escolha uma senha exclusiva com pelo menos oito caracteres.</p>
          <Field label="Nova senha">
            <input
              type="password"
              minLength={8}
              autoComplete="new-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </Field>
          <Field label="Confirmar nova senha">
            <input
              type="password"
              minLength={8}
              autoComplete="new-password"
              required
              value={confirm}
              onChange={(event) => setConfirm(event.target.value)}
            />
          </Field>
          <Button type="submit" disabled={busy}>
            {busy ? "Atualizando..." : "Atualizar senha"}
          </Button>
        </form>
      ) : (
        <>
          <p className="mt-4">
            Abra o link recebido por e-mail para redefinir sua senha. Solicite um novo link se ele
            expirou.
          </p>
          <Button asChild>
            <Link to="/auth">Voltar ao acesso</Link>
          </Button>
        </>
      )}
    </div>
  );
}
