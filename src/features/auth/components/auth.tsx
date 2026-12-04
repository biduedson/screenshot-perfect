import { useState, type FormEvent } from "react";
import { useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { useWorkspace } from "@/features/calibration/context";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { AuthForm, type AuthMode } from "./auth-form";

export { ResetPassword } from "./reset-password";

export function AuthPage() {
  const { user } = useWorkspace();
  const [mode, setMode] = useState<AuthMode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  async function oauth(provider: "google" | "lovable") {
    setBusy(true);
    try {
      // Se estiver no Docker local, localhost ou no seu domínio próprio (Hostinger):
      const isSelfHosted =
        window.location.hostname === "127.0.0.1" ||
        window.location.hostname === "localhost" ||
        !window.location.hostname.includes("lovable.app");

      if (isSelfHosted) {
        // Usa o GoTrue do seu próprio Docker/Hostinger
        const { error } = await supabase.auth.signInWithOAuth({
          provider: "google",
          options: {
            redirectTo: `${window.location.origin}/`,
          },
        });
        if (error) throw error;
      } else {
        // Mantém o fluxo original do Lovable Cloud no Preview
        const response = await lovable.auth.signInWithOAuth(provider, {
          redirect_uri: window.location.origin,
        });
        if (response.error) throw response.error;
        if (!("redirected" in response && response.redirected)) await navigate({ to: "/" });
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Não foi possível entrar.");
    } finally {
      setBusy(false);
    }
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      if (mode === "forgot") {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (error) throw error;
        setMessage("Se esta conta existir, você receberá um e-mail para redefinir a senha.");
      } else if (mode === "signup") {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: window.location.origin, data: { full_name: name } },
        });
        if (error) throw error;
        setMessage("Conta criada. Confira seu e-mail e confirme o cadastro antes de entrar.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        await navigate({ to: "/" });
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Confira seus dados e tente novamente.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthForm
      user={!!user}
      mode={mode}
      setMode={setMode}
      email={email}
      setEmail={setEmail}
      password={password}
      setPassword={setPassword}
      name={name}
      setName={setName}
      busy={busy}
      message={message}
      setMessage={setMessage}
      onOAuth={(provider) => void oauth(provider)}
      onSubmit={(event) => void submit(event)}
    />
  );
}
