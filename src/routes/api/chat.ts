import { createFileRoute } from "@tanstack/react-router";
import { GatewayError, streamResponse, type ResponsesInputItem } from "@lovable.dev/ai-gateway";
import { chatRequestSchema, type ChatRequest, type ChatStreamLine } from "@/lib/chat-request";
import { ASSISTANT_INSTRUCTIONS } from "@/lib/assistant-prompt.server";
import { chatCaller } from "@/lib/chat-auth.server";
import { backupSources } from "@/lib/backup-providers.server";
import { firstWorking, type AnswerSource } from "@/lib/fallback";
import { assistantText, signTurn, trustedMessages } from "@/lib/turn-signature.server";

const MAX_BODY_CHARS = 9_000_000;

function json(body: { error: string }, status: number) {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}

function failureMessage(error: unknown): string {
  if (error instanceof GatewayError) {
    if (error.httpStatus === 402) return "O assistente está sem créditos no momento. Avise quem cuida do app.";
    if (error.httpStatus === 429) return "Muita gente pedindo ajuda agora. Espere um minutinho e tente de novo.";
  }
  return "Não consegui responder agora. Tente de novo em instantes.";
}

function toInput(messages: ChatRequest["messages"]): ResponsesInputItem[] {
  return messages.map((message): ResponsesInputItem => {
    if (message.role === "assistant") {
      return { role: "assistant", content: assistantText(message) };
    }
    return {
      role: "user",
      content: message.parts.map((part) => {
        if (part.type === "image") return { type: "input_image" as const, image_url: part.url, detail: "auto" as const };
        if (part.type === "beep") {
          return {
            type: "input_text" as const,
            text: `[O app gravou os bips do computador pelo microfone e detectou este padrão: ${part.pattern}.]`,
          };
        }
        return { type: "input_text" as const, text: part.text };
      }),
    };
  });
}

export const Route = createFileRoute("/api/chat")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        // Only signed-in people talk to the assistant; the screen hiding the box is not the check.
        if (!(await chatCaller(request))) return json({ error: "Entre na sua conta para conversar com o assistente." }, 401);
        const raw = await request.text();
        if (raw.length > MAX_BODY_CHARS) return json({ error: "As fotos ficaram grandes demais. Envie menos fotos por vez." }, 413);
        let parsed;
        try {
          parsed = chatRequestSchema.safeParse(JSON.parse(raw));
        } catch {
          return json({ error: "Pedido inválido." }, 400);
        }
        if (!parsed.success) return json({ error: "Pedido inválido." }, 400);

        // Only answers this server signed go back to the model as the assistant's own words.
        const turnSecret = process.env["CHAT_TURN_SECRET"];
        const messages = await trustedMessages(parsed.data.messages, turnSecret);
        const builtIn: AnswerSource = {
          name: "lovable",
          async *open() {
            const stream = await streamResponse(
              { model: "openai/gpt-6-astra", instructions: ASSISTANT_INSTRUCTIONS, input: toInput(messages) },
              // Fires only when the person presses Stop or leaves; there is no timer.
              { signal: request.signal },
            );
            for await (const event of stream) {
              if (event.type === "response.output_text.delta") yield event.delta;
            }
          },
        };

        // Every source gets the whole conversation, so a backup picks up where the other stopped.
        let firstError: unknown;
        let answer;
        try {
          answer = await firstWorking(
            [builtIn, ...backupSources(ASSISTANT_INSTRUCTIONS, messages, request.signal)],
            (name, error) => {
              firstError ??= error;
              console.error(`chat: ${name} could not answer`, error instanceof GatewayError ? error.code : String(error));
            },
          );
        } catch {
          const status = firstError instanceof GatewayError && firstError.httpStatus ? firstError.httpStatus : 502;
          return json({ error: failureMessage(firstError) }, status >= 400 && status < 600 ? status : 502);
        }
        const text = answer.text;

        const encoder = new TextEncoder();
        const body = new ReadableStream<Uint8Array>({
          async start(controller) {
            const write = (line: ChatStreamLine) => controller.enqueue(encoder.encode(`${JSON.stringify(line)}\n`));
            try {
              let whole = "";
              for await (const piece of text) {
                whole += piece;
                write({ t: "d", v: piece });
              }
              write(turnSecret ? { t: "done", sig: await signTurn(turnSecret, whole) } : { t: "done" });
            } catch (error) {
              if (!request.signal.aborted) {
                console.error("chat: stream failed", error);
                write({ t: "error", message: failureMessage(error) });
              }
            } finally {
              controller.close();
            }
          },
        });

        return new Response(body, {
          headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store" },
        });
      },
    },
  },
});
