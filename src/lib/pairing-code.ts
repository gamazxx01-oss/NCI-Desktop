/**
 * The code a PC shows so a phone can connect to it, such as "PC-450910".
 * It is derived from the PC's private seed and the current 30-second window,
 * so it changes every 30 seconds. Pure and client-safe.
 */

export const CODE_WINDOW_MS = 30_000;
const CODE_PATTERN = /^PC-\d{6}$/;

export function codeWindow(timeMs: number): number {
  return Math.floor(timeMs / CODE_WINDOW_MS);
}

/** Milliseconds until the code shown at `timeMs` is replaced. */
export function msUntilNextCode(timeMs: number): number {
  return CODE_WINDOW_MS - (timeMs % CODE_WINDOW_MS);
}

function toHex(buffer: ArrayBuffer): string {
  return Array.from(new Uint8Array(buffer), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export async function sha256Hex(text: string): Promise<string> {
  return toHex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)));
}

export function randomHex(bytes: number): string {
  return toHex(crypto.getRandomValues(new Uint8Array(bytes)).buffer);
}

export async function codeForWindow(seed: string, window: number): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(seed),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const digest = new DataView(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(String(window))));
  const number = digest.getUint32(0) % 1_000_000;
  return `PC-${String(number).padStart(6, "0")}`;
}

export function pairingCode(seed: string, timeMs: number): Promise<string> {
  return codeForWindow(seed, codeWindow(timeMs));
}

/** Accepts what a person types ("pc 450 910", "450910") and returns "PC-450910", or null when it is not a code. */
export function normalizeCode(input: string): string | null {
  const digits = input.replace(/\D/g, "");
  const code = `PC-${digits}`;
  return digits.length === 6 && CODE_PATTERN.test(code) ? code : null;
}
