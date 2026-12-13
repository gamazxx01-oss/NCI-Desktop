import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Composer } from "@/components/composer";
import { LegalNotice } from "@/components/legal-notice";
import { SignInPrompt } from "@/components/sign-in-prompt";
import { useAccount } from "@/lib/account";
import { startThread, type Part } from "@/lib/threads";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "GCI Inteligência — descubra o que há de errado com o seu PC" },
      {
        name: "description",
        content:
          "Conte o problema, mande uma foto da tela ou grave os bips do computador e receba um passo a passo simples para resolver.",
      },
      { property: "og:title", content: "GCI Inteligência — descubra o que há de errado com o seu PC" },
      {
        property: "og:description",
        content: "Ajuda simples para tela azul, lentidão e outros problemas do dia a dia no computador.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const COMMON_PROBLEMS = [
  { label: "Apareceu uma tela azul", text: "Apareceu uma tela azul no meu computador e ele reiniciou sozinho." },
  { label: "Está muito lento", text: "Meu computador está muito lento para tudo." },
  { label: "Não liga", text: "Meu computador não liga." },
  { label: "Faz bips ao ligar", text: "Meu computador faz bips ao ligar e não mostra nada na tela." },
  { label: "Fica travando", text: "Meu computador fica travando do nada." },
  { label: "Sem internet", text: "Meu computador está sem internet." },
];

function Index() {
  const navigate = useNavigate();
  const { account, ready } = useAccount();
  const begin = (parts: Part[]) => {
    const threadId = startThread(parts);
    void navigate({ to: "/c/$threadId", params: { threadId } });
  };

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="mx-auto flex min-h-full w-full max-w-2xl flex-col justify-center px-5 py-10">
        <p className="mb-4 inline-flex w-fit items-center gap-2 rounded-full bg-signal px-3 py-1 text-sm font-medium text-signal-foreground">
          <span className="size-2 rounded-full bg-signal-foreground" />
          Ajuda para o seu computador
        </p>
        <h1 className="text-4xl leading-[1.05] font-bold tracking-tight text-balance sm:text-5xl">
          O que está acontecendo com o seu PC?
        </h1>
        <p className="mt-4 max-w-xl text-lg text-muted-foreground">
          Conte com as suas palavras, mande uma foto da tela ou grave os bips. Eu explico o que pode ser e o que fazer,
          passo a passo.
        </p>

        <div className="mt-8">
          {!ready ? (
            <div className="h-32" />
          ) : account ? (
            <Composer status="ready" onSend={begin} placeholder="Ex.: meu notebook desliga sozinho quando abro um vídeo…" />
          ) : (
            <SignInPrompt />
          )}
        </div>

        {account ? (
          <>
        <h2 className="mt-9 text-sm font-semibold text-muted-foreground">Ou comece por um problema comum</h2>
        <ul className="mt-3 flex flex-wrap gap-2">
          {COMMON_PROBLEMS.map((problem) => (
            <li key={problem.label}>
              <button
                type="button"
                onClick={() => begin([{ type: "text", text: problem.text }])}
                className="rounded-full border border-border bg-card px-4 py-2 text-sm font-medium transition-colors hover:border-primary hover:bg-accent hover:text-accent-foreground"
              >
                {problem.label}
              </button>
            </li>
          ))}
        </ul>
          </>
        ) : null}

        <Link
          to="/solucoes"
          className="mt-6 inline-flex w-fit items-center gap-2 text-sm font-semibold text-primary underline-offset-4 hover:underline"
        >
          Ver todas as soluções prontas, passo a passo
        </Link>

        <LegalNotice className="mt-10 text-sm" />
      </div>
    </div>
  );
}
