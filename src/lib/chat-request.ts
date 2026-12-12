import { z } from "zod";

/** Shapes shared by the browser and the chat endpoint. Client-safe. */

export const IMAGE_DATA_URL = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/;
export const MAX_IMAGES_PER_MESSAGE = 4;
export const MAX_TEXT_CHARS = 6000;

export const requestPartSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("text"), text: z.string().max(MAX_TEXT_CHARS) }),
  z.object({ type: z.literal("image"), url: z.string().max(2_500_000).regex(IMAGE_DATA_URL) }),
  z.object({ type: z.literal("beep"), pattern: z.string().max(400) }),
]);

export const chatRequestSchema = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        parts: z.array(requestPartSchema).min(1).max(8),
        /** The server's signature of an answer it produced; see turn-signature.server.ts. */
        sig: z
          .string()
          .regex(/^[0-9a-f]{64}$/)
          .optional(),
      }),
    )
    .min(1)
    .max(40),
});

export type ChatRequest = z.infer<typeof chatRequestSchema>;
export type RequestPart = z.infer<typeof requestPartSchema>;

/** One line of the endpoint's streamed reply. */
export type ChatStreamLine = { t: "d"; v: string } | { t: "done"; sig?: string } | { t: "error"; message: string };
