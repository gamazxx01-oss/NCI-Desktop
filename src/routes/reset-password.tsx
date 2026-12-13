import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { useAccount } from "@/lib/account";
import { PASSWORD_HINT, passwordProblem } from "@/lib/password-rules";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Criar senha nova — GCI Inteligência" },
      { name: "description", content: "Crie uma senha nova para a sua conta do GCI Inteligência." },
      { property: "og:title", content: "Criar senha nova — GCI Inteligência" },
      { property: "og:description", content: "Crie uma senha nova para a sua conta." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  // The link in the e-mail signs the person in for this one purpose; without that session there is nothing to change.
  const { account, ready } = useAccount();
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (busy) return;
    const problem = passwordProblem(password);
    if (problem) return setError(problem);
    setError(null);
    setBusy(true);
    const { error: failure } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (failure) {
      return setError(
        failure.code === "weak_password"
          ? "Essa senha é fraca ou já apareceu em vazamentos de senhas. Escolha outra."
          : failure.code === "same_password"
            ? "Essa já é a sua senha atual. Escolha outra."
            : "Não consegui trocar a senha. Peça um link novo e tente de novo.",
      );
    }
    setDone(true);
  };

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="mx-auto w-full max-w-md px-5 py-10">
        <h1 className="text-3xl font-bold tracking-tight">Criar senha nova</h1>
        {!ready ? null : done ? (
          <div className="mt-6 space-y-4">
            <p role="status">Senha trocada. Você já está na sua conta.</p>
            <Button asChild>
              <Link to="/">Contar um problema</Link>
            </Button>
          </div>
        ) : !account ? (
          <div className="mt-6 space-y-4">
            <p>Este link não vale mais. Peça um link novo para trocar a senha.</p>
            <Button asChild>
              <Link to="/auth" search={{ modo: "esqueci" }}>
                Pedir link novo
              </Link>
            </Button>
          </div>
        ) : (
          <form onSubmit={submit} className="mt-6 space-y-4">
            <p className="text-muted-foreground">
              Conta: <span className="break-all">{account.email}</span>
            </p>
            <div className="space-y-1.5">
              <Label htmlFor="new-password">Senha nova</Label>
              <Input
                id="new-password"
                type="password"
                autoComplete="new-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-11"
              />
              <p className="text-sm text-muted-foreground">{PASSWORD_HINT}</p>
            </div>
            {error ? (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            ) : null}
            <Button type="submit" disabled={busy} className="h-11 w-full text-base">
              {busy ? "Aguarde…" : "Salvar senha nova"}
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}
