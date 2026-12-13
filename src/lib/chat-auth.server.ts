import { createClient } from "@supabase/supabase-js";

/** The chat endpoint answers only signed-in people: the token is checked here, never trusted from the browser. */

export function bearerToken(header: string | null): string | null {
  if (!header?.startsWith("Bearer ")) return null;
  const token = header.slice("Bearer ".length).trim();
  return token.split(".").length === 3 && !/\s/.test(token) ? token : null;
}

/** The signed-in person's id, or null when the request carries no valid session. */
export async function chatCaller(request: Request): Promise<string | null> {
  const token = bearerToken(request.headers.get("authorization"));
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!token || !url || !key) return null;
  const client = createClient(url, key, {
    global: { headers: { Authorization: `Bearer ${token}` } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data, error } = await client.auth.getClaims(token);
  if (error || !data?.claims.sub) return null;
  return data.claims.sub;
}
