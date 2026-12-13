import { Link } from "@tanstack/react-router";
import { LockIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** Shown in place of the message box to someone who has not signed in. */
export function SignInPrompt({ className }: { className?: string }) {
  return (
    <div className={cn("rounded-2xl border border-border bg-card p-5 shadow-lift", className)}>
      <p className="flex items-center gap-2 font-display text-lg font-semibold">
        <LockIcon className="size-5 shrink-0 text-primary" />
        Entre na sua conta para conversar
      </p>
      <p className="mt-1 text-sm text-muted-foreground">
        Para falar com o assistente é preciso entrar com e-mail e senha. As soluções prontas continuam abertas.
      </p>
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
    </div>
  );
}
