import { authHeader } from "@/lib/account";
import { useSyncExternalStore } from "react";
import { z } from "zod";
import { MAX_TEXT_CHARS, type ChatRequest, type ChatStreamLine, type RequestPart } from "./chat-request";

/**
 * Conversations live in this browser only (no accounts). One module-level store
 * owns the list, the reply in progress and saving, so a reply keeps arriving
 * while the person looks at another conversation.
 */

const STORAGE_KEY = "gci.threads.v1";
/** Only the newest photos go back to the assistant; older ones are mentioned in words. */
const PHOTO_MESSAGES_SENT = 3;
const MESSAGES_SENT = 30;

const partSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("text"), text: z.string() }),
  z.object({ type: z.literal("image"), url: z.string() }),
  /** A photo dropped from this device to free space. */
  z.object({ type: z.literal("image_removed") }),
  z.object({ type: z.literal("beep"), pattern: z.string() }),
]);
const messageSchema = z.object({
  id: z.string(),
  role: z.enum(["user", "assistant"]),
  parts: z.array(partSchema),
  /** The server's signature of this answer, sent back so the server recognises its own words. */
  sig: z.string().optional(),
});
const threadSchema = z.object({
  id: z.string(),
  title: z.string(),
  updatedAt: z.number(),
  messages: z.array(messageSchema),
});

export type Part = z.infer<typeof partSchema>;
export type ChatMessage = z.infer<typeof messageSchema>;
export type Thread = z.infer<typeof threadSchema>;
export type ChatStatus = "submitted" | "streaming" | "ready" | "error";

type State = {
  loaded: boolean;
  threads: Thread[];
  status: Record<string, ChatStatus>;
  errors: Record<string, string>;
};

const SERVER_STATE: State = { loaded: false, threads: [], status: {}, errors: {} };
let state: State = SERVER_STATE;
const listeners = new Set<() => void>();
const controllers = new Map<string, AbortController>();

const GENERIC_ERROR = "Não consegui responder agora. Tente de novo em instantes.";
const NETWORK_ERROR = "Parece que a internet caiu. Confira a conexão e tente de novo.";

function emit() {
  for (const listener of listeners) listener();
}

function update(patch: Partial<State>) {
  state = { ...state, ...patch };
  emit();
}

function load() {
  if (state.loaded || typeof window === "undefined") return;
  let threads: Thread[] = [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = z.array(threadSchema).safeParse(raw ? JSON.parse(raw) : []);
    if (parsed.success) threads = parsed.data;
  } catch {
    threads = [];
  }
  state = { ...state, loaded: true, threads };
}

function withoutPhotos(thread: Thread): Thread {
  return {
    ...thread,
    messages: thread.messages.map((m) => ({
      ...m,
      parts: m.parts.map((p) => (p.type === "image" ? { type: "image_removed" as const } : p)),
    })),
  };
}

/** Saves to the device; when it is full, drops photos from older conversations first. */
function persist() {
  if (typeof window === "undefined") return;
  const attempts: (() => Thread[])[] = [
    () => state.threads,
    () => state.threads.map((t, i) => (i === 0 ? t : withoutPhotos(t))),
    () => state.threads.map(withoutPhotos),
  ];
  for (const attempt of attempts) {
    const threads = attempt();
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(threads));
      if (threads !== state.threads) update({ threads });
      return;
    } catch {
      // Storage full: try the next, lighter version.
    }
  }
}

function newId(): string {
  return crypto.randomUUID();
}

function titleFor(parts: Part[]): string {
  const text = parts.find((p) => p.type === "text");
  if (text && text.type === "text" && text.text.trim()) {
    const clean = text.text.trim().replace(/\s+/g, " ");
    return clean.length > 48 ? `${clean.slice(0, 47)}…` : clean;
  }
  if (parts.some((p) => p.type === "beep")) return "Bips ao ligar";
  return "Foto do problema";
}

function replaceThread(id: string, change: (thread: Thread) => Thread) {
  const current = state.threads.find((t) => t.id === id);
  if (!current) return;
  const changed = change(current);
  // Newest conversation first.
  update({ threads: [changed, ...state.threads.filter((t) => t.id !== id)] });
}

function toRequest(messages: ChatMessage[]): ChatRequest {
  const recent = messages.slice(-MESSAGES_SENT);
  const withPhotos = recent.filter((m) => m.parts.some((p) => p.type === "image")).slice(-PHOTO_MESSAGES_SENT);
  return {
    messages: recent
      .map((message) => ({
        role: message.role,
        ...(message.role === "assistant" && message.sig ? { sig: message.sig } : {}),
        parts: message.parts
          .map((part): RequestPart | null => {
            if (part.type === "image_removed" || (part.type === "image" && !withPhotos.includes(message))) {
              return { type: "text", text: "[A pessoa enviou uma foto antes nesta conversa.]" };
            }
            if (part.type === "text") return part.text.trim() ? { type: "text", text: part.text.slice(0, MAX_TEXT_CHARS) } : null;
            return part;
          })
          .filter((part): part is RequestPart => part !== null),
      }))
      .filter((message) => message.parts.length > 0),
  };
}

function setAssistantText(threadId: string, messageId: string, text: string, sig?: string) {
  replaceThread(threadId, (thread) => {
    const reply: ChatMessage = { id: messageId, role: "assistant", parts: [{ type: "text", text }], ...(sig ? { sig } : {}) };
    const exists = thread.messages.some((m) => m.id === messageId);
    return {
      ...thread,
      updatedAt: Date.now(),
      messages: exists ? thread.messages.map((m) => (m.id === messageId ? reply : m)) : [...thread.messages, reply],
    };
  });
}

/** Asks the assistant to answer the conversation as it stands. Safe to call twice: the second call is ignored. */
export async function runAssistant(threadId: string): Promise<void> {
  const running = state.status[threadId];
  if (running === "submitted" || running === "streaming") return;
  const thread = state.threads.find((t) => t.id === threadId);
  if (!thread || thread.messages.length === 0) return;

  const { [threadId]: _cleared, ...errors } = state.errors;
  update({ status: { ...state.status, [threadId]: "submitted" }, errors });

  const controller = new AbortController();
  controllers.set(threadId, controller);
  const replyId = newId();
  let text = "";
  let failure: string | null = null;

  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json", ...(await authHeader()) },
      body: JSON.stringify(toRequest(thread.messages)),
      signal: controller.signal,
    });
    if (!response.ok || !response.body) {
      const body: unknown = await response.json().catch(() => null);
      const parsed = z.object({ error: z.string() }).safeParse(body);
      failure = parsed.success ? parsed.data.error : GENERIC_ERROR;
    } else {
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";
        for (const line of lines) {
          if (!line.trim()) continue;
          const event = JSON.parse(line) as ChatStreamLine;
          if (event.t === "d") {
            text += event.v;
            setAssistantText(threadId, replyId, text);
            if (state.status[threadId] !== "streaming") {
              update({ status: { ...state.status, [threadId]: "streaming" } });
            }
          } else if (event.t === "done") {
            if (event.sig && text) setAssistantText(threadId, replyId, text, event.sig);
          } else if (event.t === "error") {
            failure = event.message;
          }
        }
      }
      if (!failure && !text) failure = GENERIC_ERROR;
    }
  } catch {
    // A Stop from the person is not a failure; anything else is the connection.
    if (!controller.signal.aborted) failure = NETWORK_ERROR;
  } finally {
    controllers.delete(threadId);
  }

  update({
    status: { ...state.status, [threadId]: failure ? "error" : "ready" },
    errors: failure ? { ...state.errors, [threadId]: failure } : state.errors,
  });
  persist();
}

export function stopAssistant(threadId: string) {
  controllers.get(threadId)?.abort();
}

/** Starts a new conversation with the person's first message and returns its id. */
export function startThread(parts: Part[]): string {
  load();
  const id = newId();
  const thread: Thread = {
    id,
    title: titleFor(parts),
    updatedAt: Date.now(),
    messages: [{ id: newId(), role: "user", parts }],
  };
  update({ threads: [thread, ...state.threads] });
  persist();
  void runAssistant(id);
  return id;
}

export function sendMessage(threadId: string, parts: Part[]) {
  replaceThread(threadId, (thread) => ({
    ...thread,
    updatedAt: Date.now(),
    messages: [...thread.messages, { id: newId(), role: "user", parts }],
  }));
  persist();
  void runAssistant(threadId);
}

export function deleteThread(threadId: string) {
  stopAssistant(threadId);
  update({ threads: state.threads.filter((t) => t.id !== threadId) });
  persist();
}

function subscribe(listener: () => void) {
  load();
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** The whole store. `loaded` is false on the server and during the first browser render. */
export function useThreads(): State {
  return useSyncExternalStore(
    subscribe,
    () => state,
    () => SERVER_STATE,
  );
}
