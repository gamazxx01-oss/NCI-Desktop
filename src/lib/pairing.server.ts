import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { codeForWindow, codeWindow, msUntilNextCode, randomHex, sha256Hex } from "./pairing-code";

/**
 * Phone–PC connection. The tables are closed to browsers; every function here
 * first checks the caller's own secret (the PC's or the connected phone's).
 */

/** A PC counts as open while it checked in this recently. */
const PC_ONLINE_MS = 15_000;
/** Only PCs showing the code right now can be connected to. */
const PC_PAIRABLE_MS = 60_000;
/** A connection request the PC did not answer expires. */
const REQUEST_TTL_MS = 120_000;
const COMMANDS_SHOWN = 30;
/**
 * A PC record nobody checked in on for this long is deleted (its commands go with it).
 * Registering needs no account, so this is what keeps abandoned records from piling up;
 * a PC that comes back later simply registers again.
 */
const PC_KEPT_MS = 24 * 60 * 60 * 1000;

export type SentCommand = { id: string; label: string; command: string; done: boolean; createdAt: string };
export type PhoneOnPc = "none" | "asking" | "connected";

async function listCommands(deviceId: string): Promise<SentCommand[]> {
  const { data, error } = await supabaseAdmin
    .from("pc_commands")
    .select("id, label, command, status, created_at")
    .eq("device_id", deviceId)
    .order("created_at", { ascending: false })
    .limit(COMMANDS_SHOWN);
  if (error) throw new Error(error.message);
  return data.map((row) => ({
    id: row.id,
    label: row.label,
    command: row.command,
    done: row.status === "done",
    createdAt: row.created_at,
  }));
}

async function findPc(deviceId: string, secret: string) {
  const { data, error } = await supabaseAdmin.from("pc_devices").select("*").eq("id", deviceId).maybeSingle();
  if (error) throw new Error(error.message);
  if (!data || data.secret_hash !== (await sha256Hex(secret))) return null;
  return data;
}

async function findPhoneLink(deviceId: string, token: string) {
  const { data, error } = await supabaseAdmin.from("pc_devices").select("*").eq("id", deviceId).maybeSingle();
  if (error) throw new Error(error.message);
  if (!data || !data.phone_token_hash || data.phone_token_hash !== (await sha256Hex(token))) return null;
  return data;
}

function phoneOnPc(row: { phone_token_hash: string | null; phone_approved: boolean; phone_requested_at: string | null }): PhoneOnPc {
  if (!row.phone_token_hash) return "none";
  if (row.phone_approved) return "connected";
  const asked = row.phone_requested_at ? Date.parse(row.phone_requested_at) : 0;
  return Date.now() - asked < REQUEST_TTL_MS ? "asking" : "none";
}

export async function registerPc(): Promise<{ deviceId: string; secret: string }> {
  const stale = new Date(Date.now() - PC_KEPT_MS).toISOString();
  const { error: pruneError } = await supabaseAdmin.from("pc_devices").delete().lt("last_seen_at", stale);
  // Cleaning up must never stop a PC from opening.
  if (pruneError) console.error("pairing: could not remove old PC records", pruneError.message);

  const secret = randomHex(32);
  const { data, error } = await supabaseAdmin
    .from("pc_devices")
    .insert({ secret_hash: await sha256Hex(secret), pairing_seed: randomHex(32) })
    .select("id")
    .single();
  if (error) throw new Error(error.message);
  return { deviceId: data.id, secret };
}

export async function pcState(deviceId: string, secret: string) {
  const pc = await findPc(deviceId, secret);
  if (!pc) return { ok: false as const };
  const now = Date.now();
  const { error } = await supabaseAdmin
    .from("pc_devices")
    .update({ last_seen_at: new Date(now).toISOString() })
    .eq("id", deviceId);
  if (error) throw new Error(error.message);
  const phone = phoneOnPc(pc);
  return {
    ok: true as const,
    code: await codeForWindow(pc.pairing_seed, codeWindow(now)),
    expiresInMs: msUntilNextCode(now),
    phone,
    commands: phone === "connected" ? await listCommands(deviceId) : [],
  };
}

export async function pcAnswerPhone(deviceId: string, secret: string, allow: boolean): Promise<boolean> {
  const pc = await findPc(deviceId, secret);
  if (!pc) return false;
  const { error } = await supabaseAdmin
    .from("pc_devices")
    .update(allow ? { phone_approved: true } : { phone_token_hash: null, phone_approved: false, phone_requested_at: null })
    .eq("id", deviceId);
  if (error) throw new Error(error.message);
  return true;
}

export async function pcMarkDone(deviceId: string, secret: string, commandId: string): Promise<boolean> {
  const pc = await findPc(deviceId, secret);
  if (!pc) return false;
  const { error } = await supabaseAdmin
    .from("pc_commands")
    .update({ status: "done", done_at: new Date().toISOString() })
    .eq("id", commandId)
    .eq("device_id", deviceId);
  if (error) throw new Error(error.message);
  return true;
}

/** The phone typed a code: find the one open PC showing it and ask that PC to allow the connection. */
export async function phonePair(code: string) {
  const now = Date.now();
  const { data, error } = await supabaseAdmin
    .from("pc_devices")
    .select("id, pairing_seed")
    .gte("last_seen_at", new Date(now - PC_PAIRABLE_MS).toISOString())
    .order("last_seen_at", { ascending: false })
    .limit(1000);
  if (error) throw new Error(error.message);

  // The code just replaced is still accepted, so typing it at the last second works.
  const windows = [codeWindow(now), codeWindow(now) - 1];
  const matches: string[] = [];
  for (const pc of data) {
    for (const window of windows) {
      if ((await codeForWindow(pc.pairing_seed, window)) === code) {
        matches.push(pc.id);
        break;
      }
    }
  }
  const deviceId = matches[0];
  // Two PCs showing the same code at once is rare; refusing is safer than guessing.
  if (!deviceId || matches.length !== 1) return { ok: false as const };

  const token = randomHex(32);
  const { error: updateError } = await supabaseAdmin
    .from("pc_devices")
    .update({
      phone_token_hash: await sha256Hex(token),
      phone_approved: false,
      phone_requested_at: new Date(now).toISOString(),
    })
    .eq("id", deviceId);
  if (updateError) throw new Error(updateError.message);
  return { ok: true as const, deviceId, token };
}

export async function phoneState(deviceId: string, token: string) {
  const pc = await findPhoneLink(deviceId, token);
  if (!pc || phoneOnPc(pc) === "none") return { ok: false as const };
  return {
    ok: true as const,
    approved: pc.phone_approved,
    pcOnline: Date.now() - Date.parse(pc.last_seen_at) < PC_ONLINE_MS,
    commands: pc.phone_approved ? await listCommands(deviceId) : [],
  };
}

export async function phoneSend(deviceId: string, token: string, label: string, command: string): Promise<boolean> {
  const pc = await findPhoneLink(deviceId, token);
  if (!pc || !pc.phone_approved) return false;
  const { error } = await supabaseAdmin.from("pc_commands").insert({ device_id: deviceId, label, command });
  if (error) throw new Error(error.message);
  return true;
}

export async function phoneDisconnect(deviceId: string, token: string): Promise<void> {
  const pc = await findPhoneLink(deviceId, token);
  if (!pc) return;
  const { error } = await supabaseAdmin
    .from("pc_devices")
    .update({ phone_token_hash: null, phone_approved: false, phone_requested_at: null })
    .eq("id", deviceId);
  if (error) throw new Error(error.message);
}
