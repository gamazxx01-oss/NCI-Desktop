import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronRightIcon, ClockIcon, PlayIcon } from "lucide-react";
import { VideosNotice } from "@/components/videos-notice";
import { SOLUTIONS } from "@/lib/solutions";

export const Route = createFileRoute("/solucoes/")({
  head: () => ({
    meta: [
      { title: "Soluções para problemas comuns do PC — GCI Inteligência" },
      {
        name: "description",
        content: "Passo a passo simples para computador que não liga, tela azul, lentidão, falta de memória, bips e outros problemas do dia a dia.",
      },
      { property: "og:title", content: "Soluções para problemas comuns do PC — GCI Inteligência" },
      { property: "og:description", content: "Passo a passo simples para os problemas mais comuns do computador." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SolutionsPage,
});

function SolutionsPage() {
  return (
    <div className="flex-1 overflow-y-auto">
      <div className="mx-auto w-full max-w-3xl px-5 py-10">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Soluções</h1>
        <p className="mt-3 max-w-xl text-lg text-muted-foreground">
          Os problemas mais comuns do computador, cada um com o passo a passo para resolver.
        </p>
        <VideosNotice className="mt-6" />
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {SOLUTIONS.map((solution) => (
            <li key={solution.slug}>
              <Link
                to="/solucoes/$slug"
                params={{ slug: solution.slug }}
                className="grid h-full grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-2xl border border-border bg-card p-5 transition-colors hover:border-primary hover:bg-accent"
              >
                <span className="min-w-0">
                  <span className="block font-display text-lg leading-snug font-semibold">{solution.title}</span>
                  <span className="mt-1 block text-sm text-muted-foreground">{solution.summary}</span>
                  <span className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-muted-foreground">
                    <span className="inline-flex items-center gap-1.5">
                      <ClockIcon className="size-3.5" /> {solution.time}
                    </span>
                    {solution.video ? (
                      <span className="inline-flex items-center gap-1.5 text-primary">
                        <PlayIcon className="size-3.5" /> Com vídeo
                      </span>
                    ) : null}
                  </span>
                </span>
                <ChevronRightIcon className="size-5 shrink-0 text-muted-foreground" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
