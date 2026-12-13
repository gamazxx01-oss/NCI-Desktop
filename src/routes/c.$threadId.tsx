import { createFileRoute, Link } from "@tanstack/react-router";
import { AudioLinesIcon, ImageOffIcon, RotateCwIcon } from "lucide-react";
import { Conversation, ConversationContent, ConversationScrollButton } from "@/components/ai-elements/conversation";
import { Message, MessageContent, MessageResponse } from "@/components/ai-elements/message";
import { Shimmer } from "@/components/ai-elements/shimmer";
import { AnswerCommands } from "@/components/answer-commands";
import { AnswerSolutions } from "@/components/answer-solutions";
import { BrandMark } from "@/components/brand-mark";
import { Composer } from "@/components/composer";
import { LegalNotice } from "@/components/legal-notice";
import { SignInPrompt } from "@/components/sign-in-prompt";
import { useAccount } from "@/lib/account";
import { Button } from "@/components/ui/button";
import { withoutSolutionMarkers } from "@/lib/solution-links";
import { runAssistant, sendMessage, stopAssistant, useThreads, type ChatMessage } from "@/lib/threads";

export const Route = createFileRoute("/c/$threadId")({
  head: () => ({
    meta: [
      { title: "Conversa — GCI Inteligência" },
      { name: "description", content: "Sua conversa com o assistente do GCI Inteligência sobre um problema no computador." },
      { property: "og:title", content: "Conversa — GCI Inteligência" },
      { property: "og:description", content: "Ajuda passo a passo para um problema no computador." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ThreadPage,
});

function UserParts({ message }: { message: ChatMessage }) {
  const photos = message.parts.filter((part) => part.type === "image");
  return (
    <>
      {photos.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          {photos.map((photo, i) => (
            <img key={i} src={photo.url} alt="Foto enviada" className="max-h-56 max-w-full rounded-lg object-cover" />
          ))}
        </div>
      ) : null}
      {message.parts.map((part, i) => {
        if (part.type === "beep") {
          return (
            <p key={i} className="flex items-center gap-2 text-sm font-medium">
              <AudioLinesIcon className="size-4 shrink-0" />
              Bips gravados: {part.pattern}
            </p>
          );
        }
        if (part.type === "image_removed") {
          return (
            <p key={i} className="flex items-center gap-2 text-sm opacity-80">
              <ImageOffIcon className="size-4 shrink-0" />
              Foto removida para liberar espaço
            </p>
          );
        }
        if (part.type === "text") {
          return (
            <p key={i} className="text-base whitespace-pre-wrap">
              {part.text}
            </p>
          );
        }
        return null;
      })}
    </>
  );
}

function ThreadPage() {
  const { threadId } = Route.useParams();
  const { threads, status, errors, loaded } = useThreads();
  const thread = threads.find((t) => t.id === threadId);
  const current = status[threadId] ?? "ready";
  const busy = current === "submitted" || current === "streaming";
  const { account, ready } = useAccount();

  if (!loaded) return <div className="flex-1" />;

  if (!thread) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
        <h1 className="text-2xl font-bold">Conversa não encontrada</h1>
        <p className="max-w-sm text-muted-foreground">
          Ela pode ter sido apagada ou ter sido criada em outro aparelho. As conversas ficam guardadas só no aparelho
          em que foram feitas.
        </p>
        <Button asChild>
          <Link to="/">Contar um novo problema</Link>
        </Button>
      </div>
    );
  }

  const last = thread.messages[thread.messages.length - 1];
  const waitingForReply = !busy && last?.role === "user";

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <h1 className="hidden truncate border-b border-border px-6 py-4 text-lg font-semibold md:block">{thread.title}</h1>
      <Conversation key={threadId}>
        <ConversationContent className="mx-auto w-full max-w-3xl gap-6 px-4 py-6">
          {thread.messages.map((message, index) =>
            message.role === "user" ? (
              <Message key={message.id} from="user" className="max-w-[85%]">
                <MessageContent className="group-[.is-user]:rounded-2xl group-[.is-user]:rounded-br-md group-[.is-user]:bg-primary group-[.is-user]:text-primary-foreground">
                  <UserParts message={message} />
                </MessageContent>
              </Message>
            ) : (
              <Message key={message.id} from="assistant" className="max-w-full">
                <div className="flex items-center gap-2 text-sm font-semibold">
                  <BrandMark className="size-6" /> GCI Inteligência
                </div>
                <MessageContent className="text-base leading-relaxed">
                  <MessageResponse isAnimating={current === "streaming" && index === thread.messages.length - 1}>
                    {withoutSolutionMarkers(message.parts.map((part) => (part.type === "text" ? part.text : "")).join(""))}
                  </MessageResponse>
                </MessageContent>
                <AnswerSolutions answer={message.parts.map((part) => (part.type === "text" ? part.text : "")).join("")} />
                {current === "streaming" && index === thread.messages.length - 1 ? null : (
                  <AnswerCommands
                    answer={message.parts.map((part) => (part.type === "text" ? part.text : "")).join("")}
                    label={thread.title}
                  />
                )}
              </Message>
            ),
          )}

          {current === "submitted" ? (
            <div className="flex items-center gap-2">
              <BrandMark className="size-6" />
              <Shimmer className="text-base">Analisando o problema…</Shimmer>
            </div>
          ) : null}

          {waitingForReply && account ? (
            <div role="alert" className="flex flex-wrap items-center gap-3 rounded-xl border border-border bg-card p-4">
              <p className="min-w-0 flex-1 text-sm">{errors[threadId] ?? "Ainda não respondi a sua última mensagem."}</p>
              <Button variant="outline" onClick={() => void runAssistant(threadId)}>
                <RotateCwIcon /> Tentar de novo
              </Button>
            </div>
          ) : null}
        </ConversationContent>
        <ConversationScrollButton aria-label="Ir para o fim da conversa" />
      </Conversation>

      <div className="mx-auto w-full max-w-3xl px-4 pb-4">
        {!ready ? (
          <div className="h-24" />
        ) : account ? (
          <Composer
            key={threadId}
            status={current}
            onSend={(parts) => sendMessage(threadId, parts)}
            onStop={() => stopAssistant(threadId)}
            placeholder="Responda aqui ou conte o que aconteceu…"
          />
        ) : (
          <SignInPrompt />
        )}
        <LegalNotice className="mt-2 text-center text-xs" />
      </div>
    </div>
  );
}
