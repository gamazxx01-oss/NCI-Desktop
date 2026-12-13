import { useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { MonitorSmartphoneIcon, MoonIcon, SunIcon, type LucideIcon } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { useAccount } from "@/lib/account";
import { PASSWORD_HINT, passwordProblem } from "@/lib/password-rules";
import { useTheme, type ThemeChoice } from "@/lib/theme";

export const Route = createFileRoute("/configuracoes")({
  head: () => ({
    meta: [
      { title: "Configurações — GCI Inteligência" },
      { name: "description", content: "Escolha a cor do GCI Inteligência (sistema, preto ou branco) e cuide da sua conta." },
      { property: "og:title", content: "Configurações — GCI Inteligência" },
      { property: "og:description", content: "Cor do site e conta." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SettingsPage,
});

const THEMES: { value: ThemeChoice; label: string; hint: string; icon: LucideIcon }[] = [
  { value: "system", label: "Sistema", hint: "Igual ao aparelho", icon: MonitorSmartphoneIcon },
  { value: "dark", label: "Preto", hint: "Fundo escuro", icon: MoonIcon },
  { value: "light", label: "Branco", hint: "Fundo claro", icon: SunIcon },
];

function ChangePassword() {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (busy) return;
    setDone(false);
    const problem = passwordProblem(next);
    if (problem) return setError(problem);
    setError(null);
    setBusy(true);
    const change = { password: next, current_password: current } as Parameters<typeof supabase.auth.updateUser>[0];
    const { error: failure } = await supabase.auth.updateUser(change);
    setBusy(false);
    if (failure) {
      return setError(
        failure.code === "weak_password"
          ? "Essa senha é fraca ou já apareceu em vazamentos de senhas. Escolha outra."
          : failure.code === "same_password"
            ? "A senha nova precisa ser diferente da atual."
            : "Não consegui trocar a senha. Confira a senha atual e tente de novo.",
      );
    }
    setCurrent("");
    setNext("");
    setDone(true);
  };

  return (
    <form onSubmit={submit} className="mt-5 space-y-4 border-t border-border pt-5">
      <h3 className="font-semibold">Trocar a senha</h3>
      <div className="space-y-1.5">
        <Label htmlFor="current-password">Senha atual</Label>
        <Input
          id="current-password"
          type="password"
          autoComplete="current-password"
          required
          value={current}
          onChange={(e) => setCurrent(e.target.value)}
          className="h-11"
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="next-password">Senha nova</Label>
        <Input
          id="next-password"
          type="password"
          autoComplete="new-password"
          required
          value={next}
          onChange={(e) => setNext(e.target.value)}
          className="h-11"
        />
        <p className="text-sm text-muted-foreground">{PASSWORD_HINT}</p>
      </div>
      {error ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
      {done ? <p role="status">Senha trocada.</p> : null}
      <Button type="submit" variant="outline" disabled={busy}>
        {busy ? "Aguarde…" : "Salvar senha nova"}
      </Button>
    </form>
  );
}

function SettingsPage() {
  const { choice, choose } = useTheme();
  const { account, ready } = useAccount();
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const signOut = async () => {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    await navigate({ to: "/auth", replace: true });
  };

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="mx-auto w-full max-w-2xl px-5 py-10">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Configurações</h1>

        <section className="mt-8">
          <h2 className="text-xl font-semibold">Cor do site</h2>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {THEMES.map((theme) => (
              <button
                key={theme.value}
                type="button"
                aria-pressed={choice === theme.value}
                onClick={() => choose(theme.value)}
                className={`flex flex-col items-center gap-1.5 rounded-xl border px-2 py-4 text-center transition-colors ${
                  choice === theme.value
                    ? "border-primary bg-accent text-accent-foreground"
                    : "border-border bg-card hover:border-primary"
                }`}
              >
                <theme.icon className="size-6" />
                <span className="font-semibold">{theme.label}</span>
                <span className="text-xs text-muted-foreground">{theme.hint}</span>
              </button>
            ))}
          </div>
        </section>

        <section className="mt-10">
          <h2 className="text-xl font-semibold">Conta</h2>
          <div className="mt-3 rounded-xl border border-border bg-card p-5">
            {!ready ? (
              <div className="h-16" />
            ) : account ? (
              <>
                <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
                  <p className="min-w-0">
                    <span className="block text-sm text-muted-foreground">Você entrou como</span>
                    <span className="block truncate font-semibold">{account.email}</span>
                  </p>
                  <Button variant="outline" onClick={() => void signOut()}>
                    Sair
                  </Button>
                </div>
                <ChangePassword />
              </>
            ) : (
              <>
                <p>Você ainda não entrou. Para conversar com o assistente é preciso ter uma conta, só com e-mail e senha.</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Button asChild>
                    <Link to="/auth">Entrar</Link>
                  </Button>
                  <Button asChild variant="outline">
                    <Link to="/auth" search={{ modo: "criar" }}>
                      Criar conta
                    </Link>
                  </Button>
                </div>
              </>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
