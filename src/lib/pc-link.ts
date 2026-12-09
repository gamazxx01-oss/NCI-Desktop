import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useSyncExternalStore } from "react";
import { z } from "zod";
import { getPhoneState } from "./pairing.functions";

/** The phone's side of a connection to a PC, remembered on this device. */

const KEY = "gci.pclink.v1";
const linkSchema = z.object({ deviceId: z.string(), token: z.string() });
export type PcLink = z.infer<typeof linkSchema>;

type State = { loaded: boolean; link: PcLink | null };
const SERVER_STATE: State = { loaded: false, link: null };
let state: State = SERVER_STATE;
const listeners = new Set<() => void>();

function load() {
  if (state.loaded || typeof window === "undefined") return;
  let link: PcLink | null = null;
  try {
    const parsed = linkSchema.safeParse(JSON.parse(window.localStorage.getItem(KEY) ?? "null"));
    if (parsed.success) link = parsed.data;
  } catch {
    link = null;
  }
  state = { loaded: true, link };
}

export function setPcLink(link: PcLink | null) {
  state = { loaded: true, link };
  try {
    if (link) window.localStorage.setItem(KEY, JSON.stringify(link));
    else window.localStorage.removeItem(KEY);
  } catch {
    // Without storage the connection simply lasts until the page closes.
  }
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  load();
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function usePcLink(): State {
  return useSyncExternalStore(
    subscribe,
    () => state,
    () => SERVER_STATE,
  );
}

/** Live view of the connection: whether the PC allowed it, whether it is open, and what was sent. */
export function usePhoneConnection() {
  const { link, loaded } = usePcLink();
  const fetchState = useServerFn(getPhoneState);
  const query = useQuery({
    queryKey: ["phone-connection", link?.deviceId, link?.token],
    queryFn: () => fetchState({ data: link! }),
    enabled: link !== null,
    refetchInterval: 3000,
  });
  const dropped = link !== null && query.data?.ok === false;
  // The PC refused or ended the connection: forget it here too.
  useEffect(() => {
    if (dropped) setPcLink(null);
  }, [dropped]);

  const live = link && query.data?.ok ? query.data : null;
  return {
    loaded,
    link,
    waitingApproval: link !== null && live !== null && !live.approved,
    connected: live?.approved === true,
    pcOnline: live?.pcOnline === true,
    commands: live?.commands ?? [],
    refresh: query.refetch,
  };
}
