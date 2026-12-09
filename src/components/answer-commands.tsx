import { useMutation } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { CheckIcon, SendIcon } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { extractCommands } from "@/lib/commands";
import { sendCommandToPc } from "@/lib/pairing.functions";
import { usePhoneConnection } from "@/lib/pc-link";

/** The commands found in one assistant answer, each sendable to the connected PC. */
export function AnswerCommands({
  answer,
  label,
  heading = "Comandos desta resposta",
}: {
  answer: string;
  label: string;
  heading?: string;
}) {
  const commands = extractCommands(answer);
  const connection = usePhoneConnection();
  const send = useMutation({ mutationFn: useServerFn(sendCommandToPc) });
  const [sent, setSent] = useState<string[]>([]);
  const [failed, setFailed] = useState(false);

  if (commands.length === 0) return null;
  const link = connection.link;

  return (
    <div className="mt-2 rounded-xl border border-border bg-card p-3">
      <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">{heading}</p>
      <ul className="mt-2 space-y-2">
        {commands.map((command) => (
          <li key={command} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
            <code className="truncate font-mono text-sm">{command}</code>
            {connection.connected && link ? (
              sent.includes(command) ? (
                <span className="inline-flex items-center gap-1.5 text-sm font-medium text-primary">
                  <CheckIcon className="size-4" /> Enviado
                </span>
              ) : (
                <Button
                  size="sm"
                  disabled={send.isPending}
                  onClick={() => {
                    setFailed(false);
                    send.mutate(
                      { data: { ...link, label: label.slice(0, 120), command } },
                      {
                        onSuccess: (ok) => {
                          if (ok) setSent((list) => [...list, command]);
                          else setFailed(true);
                          void connection.refresh();
                        },
                        onError: () => setFailed(true),
                      },
                    );
                  }}
                >
                  <SendIcon /> Enviar para o PC
                </Button>
              )
            ) : (
              <Button asChild size="sm" variant="outline">
                <Link to="/conectar">Conectar ao PC</Link>
              </Button>
            )}
          </li>
        ))}
      </ul>
      {failed ? (
        <p role="alert" className="mt-2 text-sm text-destructive">
          Não consegui enviar. Confira se o computador continua conectado.
        </p>
      ) : null}
    </div>
  );
}
