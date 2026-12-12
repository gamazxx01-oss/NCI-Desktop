import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import { ArrowLeftIcon, ClockIcon, MessageCircleIcon, TriangleAlertIcon, WrenchIcon } from "lucide-react";
import { AnswerCommands } from "@/components/answer-commands";
import { Button } from "@/components/ui/button";
import { VideosNotice } from "@/components/videos-notice";
import { findSolution } from "@/lib/solutions";
import { startThread } from "@/lib/threads";

export const Route = createFileRoute("/solucoes/$slug")({
  loader: ({ params }) => {
    const solution = findSolution(params.slug);
    if (!solution) throw notFound();
    return { title: solution.title, summary: solution.summary };
  },
  head: ({ loaderData }) => {
    const title = loaderData ? `${loaderData.title} — GCI Inteligência` : "Solução não encontrada — GCI Inteligência";
    const description = loaderData?.summary ?? "Esta solução não existe.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "article" },
        { name: "twitter:card", content: "summary_large_image" },
        ...(loaderData ? [] : [{ name: "robots", content: "noindex" }]),
      ],
    };
  },
  component: SolutionPage,
  notFoundComponent: () => <Missing message="Não encontrei essa solução." />,
  errorComponent: () => <Missing message="Não consegui abrir esta solução." />,
});

function Missing({ message }: { message: string }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
      <h1 className="text-2xl font-bold">{message}</h1>
      <Button asChild>
        <Link to="/solucoes">Ver todas as soluções</Link>
      </Button>
    </div>
  );
}

function SolutionPage() {
  const { slug } = Route.useParams();
  const navigate = useNavigate();
  const solution = findSolution(slug);
  if (!solution) return <Missing message="Não encontrei essa solução." />;

  const ask = () => {
    const threadId = startThread([{ type: "text", text: solution.question }]);
    void navigate({ to: "/c/$threadId", params: { threadId } });
  };

  return (
    <div className="flex-1 overflow-y-auto">
      <article className="mx-auto w-full max-w-2xl px-5 py-8">
        <Link to="/solucoes" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground">
          <ArrowLeftIcon className="size-4" /> Todas as soluções
        </Link>
        <h1 className="mt-4 text-3xl leading-tight font-bold tracking-tight sm:text-4xl">{solution.title}</h1>
        <p className="mt-3 text-lg text-muted-foreground">{solution.summary}</p>
        <p className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground">
          <ClockIcon className="size-4" /> Leva {solution.time}
        </p>

        {solution.video ? (
          <video
            className="mt-6 aspect-video w-full rounded-2xl bg-foreground"
            src={solution.video}
            controls
            playsInline
            preload="metadata"
            aria-label={`Vídeo: ${solution.title}`}
          />
        ) : (
          <VideosNotice className="mt-6" />
        )}

        <h2 className="mt-8 text-sm font-semibold text-muted-foreground">É este o seu caso?</h2>
        <ul className="mt-2 flex flex-wrap gap-2">
          {solution.signs.map((sign) => (
            <li key={sign} className="rounded-full bg-secondary px-3 py-1.5 text-sm text-secondary-foreground">
              {sign}
            </li>
          ))}
        </ul>

        <h2 className="mt-8 text-xl font-semibold">Passo a passo</h2>
        <ol className="mt-4 space-y-5">
          {solution.steps.map((step, index) => (
            <li key={index} className="grid grid-cols-[auto_minmax(0,1fr)] gap-3">
              <span className="grid size-8 place-items-center rounded-full bg-primary font-semibold text-primary-foreground">
                {index + 1}
              </span>
              <div className="min-w-0 pt-1">
                <p className="leading-relaxed">{step.text}</p>
                {step.command ? (
                  <AnswerCommands answer={`\`\`\`\n${step.command}\n\`\`\``} label={solution.title} heading="Comando deste passo" />
                ) : null}
              </div>
            </li>
          ))}
        </ol>

        {solution.warning ? (
          <p className="mt-8 grid grid-cols-[auto_minmax(0,1fr)] gap-3 rounded-2xl bg-signal p-4 text-signal-foreground">
            <TriangleAlertIcon className="mt-0.5 size-5" />
            <span>{solution.warning}</span>
          </p>
        ) : null}

        <p className="mt-4 grid grid-cols-[auto_minmax(0,1fr)] gap-3 rounded-2xl border border-border bg-card p-4">
          <WrenchIcon className="mt-0.5 size-5 text-muted-foreground" />
          <span>
            <strong className="block">Quando levar a um técnico</strong>
            {solution.technician}
          </span>
        </p>

        <div className="mt-8 rounded-2xl border border-border bg-card p-5">
          <h2 className="text-lg font-semibold">Não resolveu?</h2>
          <p className="mt-1 text-muted-foreground">Conte para o assistente o que aconteceu e ele continua daqui com você.</p>
          <Button size="lg" className="mt-4 h-12" onClick={ask}>
            <MessageCircleIcon /> Perguntar ao assistente
          </Button>
        </div>
      </article>
    </div>
  );
}
