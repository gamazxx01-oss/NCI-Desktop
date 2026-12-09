import { useMutation } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { CheckIcon, MonitorIcon } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { disconnectPhone, pairPhone } from "@/lib/pairing.functions";
import { normalizeCode } from "@/lib/pairing-code";
import { setPcLink, usePhoneConnection } from "@/lib/pc-link";

export const Route = createFileRoute("/conectar")({
  head: () => ({
    meta: [
      { title: "Conectar ao PC — GCI Inteligência" },
      { name: "description", content: "Digite o código que aparece no computador para enviar comandos do celular para ele." },
      { property: "og:title", content: "Conectar ao PC — GCI Inteligência" },
      { property: "og:description", content: "Conecte o celular ao computador com um código que muda a cada 30 segundos." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ConnectPage,
});

function ConnectPage() {
  const connection = usePhoneConnection();
  const [code, setCode] = useState("");
  const [problem, setProblem] = useState<string | null>(null);
  const pair = useMutation({ mutationFn: useServerFn(pairPhone) });
  const disconnect = useMutation({ mutationFn: useServerFn(disconnectPhone) });

  const submit = () => {
    const normalized = normalizeCode(code);
    if (!normalized) {
      setProblem("O código tem 6 números, como PC-450910.");
      return;
    }
    setProblem(null);
    pair.mutate(
      { data: { code: normalized } },
      {
        onSuccess: (result) => {
          if (result.ok) {
            setPcLink({ deviceId: result.deviceId, token: result.token });
            setCode("");
          } else {
            setProblem("Não achei um computador com esse código. Ele muda a cada 30 segundos: confira e digite de novo.");
          }
        },
        onError: () => setProblem("Não consegui conectar agora. Confira a internet e tente de novo."),
      },
    );
  };

  const leave = () => {
    const link = connection.link;
    if (!link) return;
    disconnect.mutate({ data: link });
    setPcLink(null);
  };

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="mx-auto w-full max-w-xl px-5 py-10">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Conectar ao PC</h1>

        {!connection.loaded ? null : connection.connected ? (
          <>
            <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-signal px-3 py-1 text-sm font-medium text-signal-foreground">
              <CheckIcon className="size-4" /> Celular conectado ao computador
            </p>
            <p className="mt-4 text-muted-foreground">
              {connection.pcOnline
                ? "Nas respostas do assistente, toque em “Enviar para o PC” ao lado de um comando. Ele aparece na tela do computador, pronto para executar."
                : "A tela do código não está aberta no computador agora. Abra-a de novo para receber os comandos."}
            </p>

            <h2 className="mt-8 text-sm font-semibold text-muted-foreground">Comandos enviados</h2>
            {connection.commands.length === 0 ? (
              <p className="mt-2 text-sm text-muted-foreground">Você ainda não enviou nenhum comando.</p>
            ) : (
              <ul className="mt-3 space-y-2">
                {connection.commands.map((command) => (
                  <li key={command.id} className="rounded-xl border border-border bg-card p-3">
                    <p className="font-mono text-sm break-words whitespace-pre-wrap">{command.command}</p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {command.done ? "Executado no computador" : "Esperando ser executado no computador"}
                    </p>
                  </li>
                ))}
              </ul>
            )}
            <Button variant="outline" className="mt-8" onClick={leave}>
              Desconectar
            </Button>
          </>
        ) : connection.link ? (
          <>
            <div className="mt-6 rounded-2xl border border-border bg-card p-5" role="status">
              <h2 className="text-lg font-semibold">Agora confirme no computador</h2>
              <p className="mt-1 text-muted-foreground">
                Apareceu um aviso na tela do computador. Toque em <strong>Permitir</strong> para terminar a conexão.
              </p>
            </div>
            <Button variant="outline" className="mt-6" onClick={leave}>
              Cancelar
            </Button>
          </>
        ) : (
          <>
            <ol className="mt-6 space-y-4">
              <li className="flex gap-3">
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-primary font-semibold text-primary-foreground">1</span>
                <p className="min-w-0 pt-1">
                  No computador com problema, abra este mesmo site e escolha <strong>Este é o PC</strong>. Vai aparecer
                  um código como <span className="font-mono font-semibold">PC-450910</span>.
                </p>
              </li>
              <li className="flex gap-3">
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-primary font-semibold text-primary-foreground">2</span>
                <p className="min-w-0 pt-1">Digite aqui o código. Ele muda a cada 30 segundos.</p>
              </li>
            </ol>

            <form
              className="mt-6 flex flex-col gap-3 sm:flex-row"
              onSubmit={(event) => {
                event.preventDefault();
                submit();
              }}
            >
              <label className="sr-only" htmlFor="pc-code">
                Código do computador
              </label>
              <Input
                id="pc-code"
                value={code}
                onChange={(event) => setCode(event.target.value)}
                placeholder="PC-000000"
                inputMode="numeric"
                autoComplete="off"
                className="h-14 flex-1 bg-card text-center font-mono text-2xl tracking-widest md:text-2xl"
              />
              <Button type="submit" size="lg" className="h-14" disabled={pair.isPending}>
                <MonitorIcon /> {pair.isPending ? "Conectando…" : "Conectar"}
              </Button>
            </form>
            {problem ? (
              <p role="alert" className="mt-3 text-sm text-destructive">
                {problem}
              </p>
            ) : null}
          </>
        )}
      </div>
    </div>
  );
}
