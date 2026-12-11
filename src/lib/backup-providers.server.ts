import type { ChatRequest } from "@/lib/chat-request";
import type { AnswerSource } from "@/lib/fallback";

/**
 * Backup answer providers, used only when the built-in model cannot answer
 * (credits or rate limit). Each one is an OpenAI-compatible chat endpoint
 * reached with the owner's own key; a provider without a key is skipped.
 * The model can be overridden with the *_MODEL secret without a code change.
 */
const PROVIDERS = [
  {
    name: "gemini",
    keyVar: "GOOGLE_API_KEY",
    modelVar: "GEMINI_MODEL",
    model: "gemini-2.5-flash",
    url: "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions",
  },
  {
    name: "groq",
    keyVar: "GROQ_API_KEY",
    modelVar: "GROQ_MODEL",
    model: "meta-llama/llama-4-scout-17b-16e-instruct",
    url: "https://api.groq.com/openai/v1/chat/completions",
  },
  {
    name: "openrouter",
    keyVar: "OPENROUTER_API_KEY",
    modelVar: "OPENROUTER_MODEL",
    model: "openrouter/free",
    url: "https://openrouter.ai/api/v1/chat/completions",
  },
] as const;

function toChatMessages(instructions: string, messages: ChatRequest["messages"]) {
  return [
    { role: "system", content: instructions },
    ...messages.map((message) => {
      if (message.role === "assistant") {
        return {
          role: "assistant",
          content: message.parts.map((part) => (part.type === "text" ? part.text : "")).join("\n"),
        };
      }
      return {
        role: "user",
        content: message.parts.map((part) => {
          if (part.type === "image") return { type: "image_url", image_url: { url: part.url } };
          if (part.type === "beep") {
            return {
              type: "text",
              text: `[O app gravou os bips do computador pelo microfone e detectou este padrão: ${part.pattern}.]`,
            };
          }
          return { type: "text", text: part.text };
        }),
      };
    }),
  ];
}

async function* streamChatCompletion(
  url: string,
  key: string,
  model: string,
  messages: unknown,
  signal: AbortSignal,
): AsyncGenerator<string> {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
    body: JSON.stringify({ model, messages, stream: true }),
    signal,
  });
  if (!response.ok || !response.body) {
    // Status only: the provider's body may echo request details.
    throw new Error(`backup provider answered ${response.status}`);
  }
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed.startsWith("data:")) continue;
      const payload = trimmed.slice(5).trim();
      if (payload === "[DONE]") return;
      let delta: unknown;
      try {
        const parsed = JSON.parse(payload) as { error?: unknown; choices?: { delta?: { content?: unknown } }[] };
        if (parsed.error) throw new Error("backup provider sent an error frame");
        delta = parsed.choices?.[0]?.delta?.content;
      } catch (error) {
        if (error instanceof SyntaxError) continue;
        throw error;
      }
      if (typeof delta === "string" && delta) yield delta;
    }
  }
}

/** The backup providers that have a key, in the order they are tried. */
export function backupSources(
  instructions: string,
  messages: ChatRequest["messages"],
  signal: AbortSignal,
): AnswerSource[] {
  const chatMessages = toChatMessages(instructions, messages);
  const sources: AnswerSource[] = [];
  for (const provider of PROVIDERS) {
    const key = process.env[provider.keyVar];
    if (!key) continue;
    const model = process.env[provider.modelVar] || provider.model;
    sources.push({
      name: provider.name,
      open: () => streamChatCompletion(provider.url, key, model, chatMessages, signal),
    });
  }
  return sources;
}
