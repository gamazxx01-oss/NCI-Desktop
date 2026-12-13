import { Link, useLocation, useNavigate, useParams } from "@tanstack/react-router";
import { BookOpenIcon, MenuIcon, MonitorIcon, PlusIcon, SettingsIcon, SmartphoneIcon, Trash2Icon } from "lucide-react";
import { useState, type ReactNode } from "react";
import { BrandMark } from "@/components/brand-mark";
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { usePcLink } from "@/lib/pc-link";
import { deleteThread, useThreads } from "@/lib/threads";

function ThreadList({ onNavigate }: { onNavigate?: () => void }) {
  const { threads, loaded } = useThreads();
  const params = useParams({ strict: false });
  const navigate = useNavigate();
  const activeId = params.threadId;
  const { link } = usePcLink();

  return (
    <div className="flex h-full flex-col bg-sidebar text-sidebar-foreground">
      <Link to="/" onClick={onNavigate} className="flex items-center gap-3 px-5 pt-6 pb-5">
        <BrandMark />
        <span className="font-display text-lg leading-tight font-semibold">
          GCI
          <br />
          Inteligência
        </span>
      </Link>

      <div className="px-4">
        <Link
          to="/"
          onClick={onNavigate}
          className="flex h-11 items-center justify-center gap-2 rounded-xl bg-sidebar-primary text-sm font-semibold text-sidebar-primary-foreground transition-opacity hover:opacity-90"
        >
          <PlusIcon className="size-4" />
          Novo problema
        </Link>
      </div>

      <p className="px-5 pt-7 pb-2 text-xs font-medium tracking-wide text-sidebar-foreground/60 uppercase">
        Suas conversas
      </p>
      <nav aria-label="Suas conversas" className="min-h-0 flex-1 overflow-y-auto px-3 pb-4">
        {loaded && threads.length === 0 ? (
          <p className="px-2 text-sm leading-relaxed text-sidebar-foreground/60">
            Cada problema que você contar aparece aqui, para voltar quando quiser.
          </p>
        ) : null}
        <ul className="space-y-1">
          {threads.map((thread) => (
            <li
              key={thread.id}
              className={`grid grid-cols-[minmax(0,1fr)_auto] items-center rounded-lg ${
                thread.id === activeId ? "bg-sidebar-accent text-sidebar-accent-foreground" : "hover:bg-sidebar-accent/60"
              }`}
            >
              <Link
                to="/c/$threadId"
                params={{ threadId: thread.id }}
                onClick={onNavigate}
                className="truncate px-3 py-2.5 text-sm"
              >
                {thread.title}
              </Link>
              <button
                type="button"
                aria-label={`Apagar conversa: ${thread.title}`}
                className="mr-1 grid size-8 place-items-center rounded-md text-sidebar-foreground/50 hover:bg-sidebar-border hover:text-sidebar-foreground"
                onClick={() => {
                  deleteThread(thread.id);
                  if (thread.id === activeId) void navigate({ to: "/" });
                }}
              >
                <Trash2Icon className="size-4" />
              </button>
            </li>
          ))}
        </ul>
      </nav>
      <div className="space-y-1 border-t border-sidebar-border px-3 py-3">
        <Link
          to="/solucoes"
          onClick={onNavigate}
          className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm hover:bg-sidebar-accent/60"
        >
          <BookOpenIcon className="size-4 shrink-0" />
          Soluções
        </Link>
        <Link
          to="/conectar"
          onClick={onNavigate}
          className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm hover:bg-sidebar-accent/60"
        >
          <SmartphoneIcon className="size-4 shrink-0" />
          <span className="min-w-0 flex-1">Conectar ao PC</span>
          {link ? <span className="size-2 shrink-0 rounded-full bg-sidebar-primary" aria-label="Conexão ativa" /> : null}
        </Link>
        <Link
          to="/pc"
          onClick={onNavigate}
          className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm hover:bg-sidebar-accent/60"
        >
          <MonitorIcon className="size-4 shrink-0" />
          Este é o PC
        </Link>
        <Link
          to="/configuracoes"
          onClick={onNavigate}
          className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm hover:bg-sidebar-accent/60"
        >
          <SettingsIcon className="size-4 shrink-0" />
          Configurações
        </Link>
      </div>
      <p className="border-t border-sidebar-border px-5 py-4 text-xs leading-relaxed text-sidebar-foreground/55">
        As conversas ficam guardadas só neste aparelho.
        <span className="mt-2 flex gap-4">
          <Link to="/termos" onClick={onNavigate} className="underline underline-offset-2 hover:text-sidebar-foreground">
            Termos de uso
          </Link>
          <Link
            to="/privacidade"
            onClick={onNavigate}
            className="underline underline-offset-2 hover:text-sidebar-foreground"
          >
            Privacidade
          </Link>
        </span>
      </p>
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = useLocation({ select: (location) => location.pathname });
  // The PC screen shows only the code, with no menus around it.
  if (pathname === "/pc") return <>{children}</>;

  return (
    <div className="flex h-dvh bg-background">
      <aside className="hidden w-72 shrink-0 md:block">
        <ThreadList />
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center gap-3 border-b border-border px-4 py-3 md:hidden">
          <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
            <SheetTrigger
              aria-label="Abrir conversas"
              className="grid size-10 place-items-center rounded-lg border border-border"
            >
              <MenuIcon className="size-5" />
            </SheetTrigger>
            <SheetContent side="left" className="w-72 border-0 p-0">
              <SheetTitle className="sr-only">Conversas</SheetTitle>
              <SheetDescription className="sr-only">Lista das suas conversas</SheetDescription>
              <ThreadList onNavigate={() => setMenuOpen(false)} />
            </SheetContent>
          </Sheet>
          <BrandMark className="size-8" />
          <span className="min-w-0 flex-1 truncate font-display font-semibold">GCI Inteligência</span>
          <Link
            to="/configuracoes"
            aria-label="Configurações"
            className="grid size-10 shrink-0 place-items-center rounded-lg border border-border"
          >
            <SettingsIcon className="size-5" />
          </Link>
        </header>
        <main className="flex min-h-0 flex-1 flex-col">{children}</main>
      </div>
    </div>
  );
}
