import { queryOptions, useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

/** Who is signed in on this device. The server checks the token itself; this only drives the screens. */

export type Account = { id: string; email: string };
export const ACCOUNT_KEY = ["account"] as const;

export const accountQuery = queryOptions({
  queryKey: ACCOUNT_KEY,
  queryFn: async (): Promise<Account | null> => {
    const { data } = await supabase.auth.getSession();
    const user = data.session?.user;
    return user ? { id: user.id, email: user.email ?? "" } : null;
  },
  staleTime: Infinity,
});

/** `ready` is false on the server and until the browser has looked for a session. */
export function useAccount() {
  const query = useQuery(accountQuery);
  return { account: query.data ?? null, ready: query.isSuccess };
}

/** The header that proves to the chat endpoint who is asking. Empty when signed out. */
export async function authHeader(): Promise<Record<string, string>> {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  return token ? { Authorization: `Bearer ${token}` } : {};
}
