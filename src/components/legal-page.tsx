import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";

export type LegalSection = { title: string; body: ReactNode };

export function LegalPage({
  title,
  intro,
  sections,
  updated,
}: {
  title: string;
  intro: string;
  sections: LegalSection[];
  updated: string;
}) {
  return (
    <div className="flex-1 overflow-y-auto">
      <article className="mx-auto w-full max-w-2xl px-5 py-10">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{title}</h1>
        <p className="mt-2 text-sm text-muted-foreground">Última atualização: {updated}</p>
        <p className="mt-5 text-lg text-muted-foreground">{intro}</p>
        {sections.map((section, index) => (
          <section key={section.title} className="mt-8">
            <h2 className="font-display text-xl font-semibold">
              {index + 1}. {section.title}
            </h2>
            <div className="mt-2 space-y-3 leading-relaxed">{section.body}</div>
          </section>
        ))}
        <nav aria-label="Páginas legais" className="mt-10 flex flex-wrap gap-x-6 gap-y-2 border-t border-border pt-6 text-sm font-semibold text-primary">
          <Link to="/termos" className="underline-offset-4 hover:underline">
            Termos de uso
          </Link>
          <Link to="/privacidade" className="underline-offset-4 hover:underline">
            Privacidade
          </Link>
          <Link to="/" className="underline-offset-4 hover:underline">
            Voltar ao início
          </Link>
        </nav>
      </article>
    </div>
  );
}
