import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { CheckIcon, CopyIcon, SmartphoneIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { z } from "zod";
import { BrandMark } from "@/components/brand-mark";
import { Button } from "@/components/ui/button";
import { answerPhone, getPcState, markCommandDone, registerPc } from "@/lib/pairing.functions";
import { CODE_WINDOW_MS } from "@/lib/pairing-code";

export const Route = createFileRoute("/pc")({
  head: () => ({
    meta: [
      { title: "Código do PC — GCI Inteligência" },
      { name: "description", content: "Mostre este código no computador para conectar o celular ao GCI Inteligência." },
      { property: "og:title", content: "Código do PC — GCI Inteligência" },
      { property: "og:description", content: "Conecte o celular ao computador com um código que muda a cada 30 segundos." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PcPage,
});

const IDENTITY_KEY = "gci.pc.v1";
const identitySchema = z.object({ deviceId: z.string(), secret: z.string() });
type Identity = z.infer<typeof identitySchema>;

function readIdentity(): Identity | null {
  try {
    const parsed = identitySchema.safeParse(JSON.parse(window.localStorage.getItem(IDENTITY_KEY) ?? "null"));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

// One registration per page, even if two renders ask at once.
let registering: Promise<Identity> | null = null;

function usePc() {
  const register = useServerFn(registerPc);
  const fetchState = useServerFn(getPcState);
  return useQuery({
    queryKey: ["pc-state"],
    queryFn: async () => {
      const ensure = async (): Promise<Identity> => {
        const known = readIdentity();
        if (known) return known;
        registering ??= register().then((created) => {
          window.localStorage.setItem(IDENTITY_KEY, JSON.stringify(created));
          return created;
        });
        try {
          return await registering;
        } finally {
          registering = null;
        }
      };
      let identity = await ensure();
      let state = await fetchState({ data: identity });
      if (!state.ok) {
        // This PC is no longer known: start fresh.
        window.localStorage.removeItem(IDENTITY_KEY);
        identity = await ensure();
        state = await fetchState({ data: identity });
      }
      if (!state.ok) throw new Error("pc unavailable");
      return { identity, state, fetchedAt: Date.now() };
    },
    refetchInterval: 2000,
  });
}

function Countdown({ expiresAt }: { expiresAt: number }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(timer);
  }, []);
  const left = Math.max(0, expiresAt - now);
  return (
    <div className="w-full max-w-sm">
      <div className="h-2 overflow-hidden rounded-full bg-sidebar-accent">
        <div
          className="h-full rounded-full bg-sidebar-primary transition-[width] duration-300 ease-linear"
          style={{ width: `${(left / CODE_WINDOW_MS) * 100}%` }}
        />
      </div>
      <p className="mt-3 text-sm text-sidebar-foreground/70">Muda em {Math.ceil(left / 1000)} segundos</p>
    </div>
  );
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <Button
      variant="outline"
      onClick={() => {
        void navigator.clipboard.writeText(text).then(() => {
          setCopied(true);
          window.setTimeout(() => setCopied(false), 2000);
        });
      }}
    >
      {copied ? <CheckIcon /> : <CopyIcon />} {copied ? "Copiado" : "Copiar"}
    </Button>
  );
}

function PcPage() {
  const pc = usePc();
  const queryClient = useQueryClient();
  const refresh = () => queryClient.invalidateQueries({ queryKey: ["pc-state"] });
  const answer = useMutation({ mutationFn: useServerFn(answerPhone), onSuccess: refresh });
  const markDone = useMutation({ mutationFn: useServerFn(markCommandDone), onSuccess: refresh });

  const data = pc.data;

  return (
    <div className="flex min-h-dvh flex-col bg-sidebar text-sidebar-foreground">
      <header className="flex items-center gap-3 px-6 py-5">
        <BrandMark />
        <span className="font-display text-lg font-semibold">GCI Inteligência</span>
      </header>

      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center px-6 pb-12">
        {!data ? (
          <p className="my-auto text-sidebar-foreground/70" role="status">
            {pc.isError ? "Não consegui gerar o código. Confira a internet deste computador." : "Gerando o código…"}
          </p>
        ) : data.state.phone === "connected" ? (
          <section className="w-full">
            <p className="inline-flex items-center gap-2 rounded-full bg-sidebar-primary px-3 py-1 text-sm font-medium text-sidebar-primary-foreground">
              <SmartphoneIcon className="size-4" /> Celular conectado
            </p>
            <h1 className="mt-4 text-3xl font-bold">Comandos enviados pelo celular</h1>
            <p className="mt-2 text-sidebar-foreground/70">
              Copie o comando, cole no Prompt de Comando (ou Terminal) deste computador e aperte Enter. Depois marque
              como executado.
            </p>

            {data.state.commands.length === 0 ? (
              <p className="mt-8 rounded-2xl border border-dashed border-sidebar-border p-8 text-center text-sidebar-foreground/70">
                Nenhum comando ainda. Quando você enviar um pelo celular, ele aparece aqui.
              </p>
            ) : (
              <ul className="mt-8 space-y-3">
                {data.state.commands.map((command) => (
                  <li key={command.id} className="rounded-2xl bg-card p-4 text-card-foreground">
                    {command.label ? <p className="mb-2 text-sm text-muted-foreground">{command.label}</p> : null}
                    <pre className="overflow-x-auto rounded-lg bg-muted p-3 font-mono text-sm whitespace-pre-wrap">
                      {command.command}
                    </pre>
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <CopyButton text={command.command} />
                      {command.done ? (
                        <span className="inline-flex items-center gap-1.5 text-sm font-medium text-primary">
                          <CheckIcon className="size-4" /> Executado
                        </span>
                      ) : (
                        <Button
                          disabled={markDone.isPending}
                          onClick={() => markDone.mutate({ data: { ...data.identity, commandId: command.id } })}
                        >
                          Já executei
                        </Button>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}

            <button
              type="button"
              className="mt-8 text-sm text-sidebar-foreground/70 underline underline-offset-4"
              onClick={() => answer.mutate({ data: { ...data.identity, allow: false } })}
            >
              Desconectar o celular
            </button>
          </section>
        ) : (
          <section className="my-auto flex w-full flex-col items-center text-center">
            <h1 className="text-xl font-semibold text-sidebar-foreground/80">Código deste computador</h1>
            <p
              className="mt-4 font-display text-6xl font-bold tracking-wider text-sidebar-primary tabular-nums sm:text-8xl"
              data-testid="pc-code"
            >
              {data.state.code}
            </p>
            <div className="mt-6 flex w-full justify-center">
              <Countdown key={data.state.code} expiresAt={data.fetchedAt + data.state.expiresInMs} />
            </div>
            <p className="mt-8 max-w-md text-sidebar-foreground/70">
              No celular, abra o GCI Inteligência, toque em <strong>Conectar ao PC</strong> e digite este código.
            </p>

            {data.state.phone === "asking" ? (
              <div role="alertdialog" aria-label="Pedido de conexão" className="mt-8 w-full max-w-md rounded-2xl bg-card p-5 text-left text-card-foreground">
                <h2 className="text-lg font-semibold">Um celular quer se conectar</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Só permita se foi você que digitou o código agora. O celular conectado pode enviar comandos para
                  esta tela.
                </p>
                <div className="mt-4 grid grid-cols-2 gap-2">
                  <Button
                    variant="outline"
                    disabled={answer.isPending}
                    onClick={() => answer.mutate({ data: { ...data.identity, allow: false } })}
                  >
                    Recusar
                  </Button>
                  <Button
                    disabled={answer.isPending}
                    onClick={() => answer.mutate({ data: { ...data.identity, allow: true } })}
                  >
                    Permitir
                  </Button>
                </div>
              </div>
            ) : null}
          </section>
        )}
      </main>
    </div>
  );
}
