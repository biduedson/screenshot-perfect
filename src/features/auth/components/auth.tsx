import { useState, useEffect, type FormEvent } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { LockKeyhole, Mail, ArrowRight } from "lucide-react";
import { LovableMark } from "@lovable.dev/cloud-auth-js/react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { useWorkspace } from "@/features/calibration/context";
import { Field } from "@/components/shared/primitives";
function GoogleMark() {
  return (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
      />
    </svg>
  );
}
export function AuthPage() {
  const { user } = useWorkspace();
  const [mode, setMode] = useState<"login" | "signup" | "forgot">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const navigate = useNavigate();
  async function oauth(provider: "google" | "lovable") {
    setBusy(true);
    try {
      const res = await lovable.auth.signInWithOAuth(provider, {
        redirect_uri: window.location.origin,
      });
      if (res.error) throw res.error;
      if (!("redirected" in res && res.redirected)) await navigate({ to: "/" });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Não foi possível entrar.");
    } finally {
      setBusy(false);
    }
  }
  async function submit(e: FormEvent) {
    e.preventDefault();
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
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Confira seus dados e tente novamente.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="auth-panel">
      <div className="stat-icon mb-5">
        <LockKeyhole size={20} />
      </div>
      <h1>
        {user
          ? "Seu workspace está pronto"
          : mode === "signup"
            ? "Crie sua conta"
            : mode === "forgot"
              ? "Recupere sua senha"
              : "Acesse seu workspace"}
      </h1>
      <p>
        {user
          ? "Instrumentos, calibrações e registros vinculados à sua conta."
          : "INSTRUMETRIA PRO 4.0 · Tecnologia, Precisão e Gestão."}
      </p>
      {user ? (
        <Button asChild>
          <Link to="/">
            Ir para o dashboard <ArrowRight />
          </Link>
        </Button>
      ) : (
        <>
          {mode !== "forgot" && (
            <>
              <Button
                variant="outline"
                className="provider-button google-signin"
                disabled={busy}
                onClick={() => void oauth("google")}
              >
                <GoogleMark />
                Continuar com Google
              </Button>
              <Button
                variant="outline"
                className="provider-button"
                disabled={busy}
                onClick={() => void oauth("lovable")}
              >
                <LovableMark />
                Continuar com Lovable
              </Button>
              <div className="auth-divider">ou use seu e-mail</div>
            </>
          )}
          {message ? (
            <div className="status-success rounded-md p-5 text-sm leading-6">
              <Mail size={22} className="mb-3" />
              {message}
              <Button
                variant="link"
                className="mt-3 p-0"
                onClick={() => {
                  setMessage("");
                  setMode("login");
                }}
              >
                Voltar ao acesso
              </Button>
            </div>
          ) : (
            <form onSubmit={submit}>
              {mode === "signup" && (
                <Field label="Nome completo">
                  <input
                    required
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </Field>
              )}
              <Field label="E-mail">
                <input
                  required
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </Field>
              {mode !== "forgot" && (
                <Field label="Senha">
                  <input
                    required
                    type="password"
                    minLength={8}
                    autoComplete={mode === "signup" ? "new-password" : "current-password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </Field>
              )}
              <Button className="w-full" type="submit" disabled={busy}>
                {busy
                  ? "Aguarde..."
                  : mode === "signup"
                    ? "Criar conta"
                    : mode === "forgot"
                      ? "Enviar link de recuperação"
                      : "Entrar"}
                <ArrowRight />
              </Button>
              {mode === "login" && (
                <Button
                  variant="link"
                  className="w-full mt-2 text-xs"
                  type="button"
                  onClick={() => setMode("forgot")}
                >
                  Esqueci minha senha
                </Button>
              )}
            </form>
          )}
          <div className="flex justify-center mt-5">
            <Button
              variant="link"
              className="text-xs"
              onClick={() => {
                setMessage("");
                setMode(mode === "login" ? "signup" : "login");
              }}
            >
              {mode === "login" ? "Ainda não tem uma conta? Criar conta" : "Já tem conta? Entrar"}
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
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
  async function submit(e: FormEvent) {
    e.preventDefault();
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
              onChange={(e) => setPassword(e.target.value)}
            />
          </Field>
          <Field label="Confirmar nova senha">
            <input
              type="password"
              minLength={8}
              autoComplete="new-password"
              required
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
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
