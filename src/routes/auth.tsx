import { useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { ACCOUNT_KEY, useAccount } from "@/lib/account";
import { PASSWORD_HINT, passwordProblem } from "@/lib/password-rules";

type Mode = "entrar" | "criar" | "esqueci";

export const Route = createFileRoute("/auth")({
  validateSearch: (search: Record<string, unknown>): { modo?: "criar" | "esqueci" } => {
    const modo = search["modo"];
    return modo === "criar" || modo === "esqueci" ? { modo } : {};
  },
  head: () => ({
    meta: [
      { title: "Entrar — GCI Inteligência" },
      { name: "description", content: "Entre ou crie a sua conta com e-mail e senha para conversar com o assistente do GCI Inteligência." },
      { property: "og:title", content: "Entrar — GCI Inteligência" },
      { property: "og:description", content: "Entre ou crie a sua conta com e-mail e senha." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AuthPage,
});

const TITLES: Record<Mode, string> = {
  entrar: "Entrar na conta",
  criar: "Criar conta",
  esqueci: "Esqueci a senha",
};

function AuthForm({ mode }: { mode: Mode }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState<string | null>(null);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (busy) return;
    setError(null);
    const address = email.trim();
    if (mode === "criar") {
      const problem = passwordProblem(password);
      if (problem) return setError(problem);
    }
    setBusy(true);
    try {
      if (mode === "entrar") {
        const { error: failure } = await supabase.auth.signInWithPassword({ email: address, password });
        if (failure) {
          return setError(
            failure.code === "email_not_confirmed"
              ? "Falta confirmar o e-mail. Abra a mensagem que enviamos e toque no link."
              : "E-mail ou senha incorretos.",
          );
        }
        await queryClient.invalidateQueries({ queryKey: ACCOUNT_KEY });
        await navigate({ to: "/" });
      } else if (mode === "criar") {
        const { data, error: failure } = await supabase.auth.signUp({
          email: address,
          password,
          options: { emailRedirectTo: window.location.origin },
        });
        if (failure) {
          return setError(
            failure.code === "weak_password"
              ? "Essa senha é fraca ou já apareceu em vazamentos de senhas. Escolha outra."
              : "Não consegui criar a conta. Confira o e-mail e tente de novo.",
          );
        }
        if (data.session) {
          await queryClient.invalidateQueries({ queryKey: ACCOUNT_KEY });
          await navigate({ to: "/" });
        } else {
          setSent(`Enviamos um e-mail para ${address}. Abra a mensagem e toque no link para confirmar a conta. Depois é só entrar.`);
        }
      } else {
        await supabase.auth.resetPasswordForEmail(address, { redirectTo: `${window.location.origin}/reset-password` });
        setSent("Se existir uma conta com esse e-mail, enviamos um link para criar uma senha nova.");
      }
    } catch {
      setError("Não consegui falar com o servidor. Confira a internet e tente de novo.");
    } finally {
      setBusy(false);
    }
  };

  if (sent) {
    return (
      <p role="status" className="mt-6 rounded-xl border border-border bg-card p-4 leading-relaxed">
        {sent}
      </p>
    );
  }

  return (
    <form onSubmit={submit} className="mt-6 space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="email">E-mail</Label>
        <Input
          id="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="h-11"
        />
      </div>
      {mode === "esqueci" ? null : (
        <div className="space-y-1.5">
          <Label htmlFor="password">Senha</Label>
          <Input
            id="password"
            type="password"
            autoComplete={mode === "criar" ? "new-password" : "current-password"}
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="h-11"
          />
          {mode === "criar" ? <p className="text-sm text-muted-foreground">{PASSWORD_HINT}</p> : null}
        </div>
      )}
      {error ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
      <Button type="submit" disabled={busy} className="h-11 w-full text-base">
        {busy ? "Aguarde…" : mode === "entrar" ? "Entrar" : mode === "criar" ? "Criar conta" : "Enviar link"}
      </Button>
      {mode === "entrar" ? (
        <Link to="/auth" search={{ modo: "esqueci" }} className="block text-sm font-medium text-primary underline-offset-4 hover:underline">
          Esqueci a senha
        </Link>
      ) : null}
    </form>
  );
}

function AuthPage() {
  const { modo } = Route.useSearch();
  const mode: Mode = modo ?? "entrar";
  const { account } = useAccount();

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="mx-auto w-full max-w-md px-5 py-10">
        <h1 className="text-3xl font-bold tracking-tight">{TITLES[mode]}</h1>
        {account ? (
          <div className="mt-6 space-y-4">
            <p>
              Você já entrou como <strong className="break-all">{account.email}</strong>.
            </p>
            <Button asChild>
              <Link to="/">Contar um problema</Link>
            </Button>
          </div>
        ) : (
          <>
            <p className="mt-2 text-muted-foreground">
              {mode === "esqueci"
                ? "Digite o e-mail da conta. Enviamos um link para você criar uma senha nova."
                : "A conta usa só e-mail e senha."}
            </p>
            <nav aria-label="Entrar ou criar conta" className="mt-6 grid grid-cols-2 gap-1 rounded-xl bg-muted p-1 text-sm font-semibold">
              <Link
                to="/auth"
                className={`rounded-lg px-3 py-2 text-center ${mode === "criar" ? "text-muted-foreground" : "bg-background shadow-xs"}`}
              >
                Entrar
              </Link>
              <Link
                to="/auth"
                search={{ modo: "criar" }}
                className={`rounded-lg px-3 py-2 text-center ${mode === "criar" ? "bg-background shadow-xs" : "text-muted-foreground"}`}
              >
                Criar conta
              </Link>
            </nav>
            <AuthForm key={mode} mode={mode} />
          </>
        )}
        <p className="mt-8 text-sm text-muted-foreground">
          Ao usar o site você concorda com os{" "}
          <Link to="/termos" className="underline underline-offset-2">
            Termos de uso
          </Link>{" "}
          e a{" "}
          <Link to="/privacidade" className="underline underline-offset-2">
            Privacidade
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
