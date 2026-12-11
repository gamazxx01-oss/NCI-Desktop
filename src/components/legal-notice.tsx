import { Link } from "@tanstack/react-router";

/** The standing warning shown wherever the person asks for help. */
export function LegalNotice({ className = "" }: { className?: string }) {
  return (
    <p className={`leading-relaxed text-muted-foreground ${className}`}>
      O GCI Inteligência não consegue resolver 100% dos problemas e pode errar. As respostas são orientações gerais:
      guarde uma cópia dos seus arquivos antes de mexer e, na dúvida, procure um técnico.{" "}
      <Link to="/termos" className="font-medium text-foreground underline underline-offset-2">
        Termos de uso
      </Link>{" "}
      ·{" "}
      <Link to="/privacidade" className="font-medium text-foreground underline underline-offset-2">
        Privacidade
      </Link>
    </p>
  );
}
