import { Link } from "@tanstack/react-router";
import { ChevronRightIcon, ClapperboardIcon } from "lucide-react";
import { solutionsInAnswer } from "@/lib/solution-links";

/** The ready-made solutions an assistant answer points at: the video when there is one, and the way to the steps. */
export function AnswerSolutions({ answer }: { answer: string }) {
  const solutions = solutionsInAnswer(answer);
  if (solutions.length === 0) return null;
  return (
    <ul className="mt-2 space-y-3">
      {solutions.map((solution) => (
        <li key={solution.slug} className="overflow-hidden rounded-2xl border border-border bg-card">
          {solution.video ? (
            <video
              className="aspect-video w-full bg-foreground"
              src={solution.video}
              controls
              playsInline
              preload="metadata"
              aria-label={`Vídeo: ${solution.title}`}
            />
          ) : null}
          <div className="p-4">
            <p className="font-display text-lg leading-snug font-semibold">{solution.title}</p>
            <p className="mt-1 text-sm text-muted-foreground">{solution.summary}</p>
            {solution.video ? null : (
              <p className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
                <ClapperboardIcon className="size-4 shrink-0" /> O vídeo desta solução ainda está sendo feito.
              </p>
            )}
            <Link
              to="/solucoes/$slug"
              params={{ slug: solution.slug }}
              className="mt-3 inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
            >
              Ver o passo a passo <ChevronRightIcon className="size-4" />
            </Link>
          </div>
        </li>
      ))}
    </ul>
  );
}
