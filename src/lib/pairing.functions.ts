import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { normalizeCode } from "./pairing-code";
import * as pairing from "./pairing.server";

const secret = z.string().regex(/^[0-9a-f]{64}$/);
const pcIdentity = z.object({ deviceId: z.uuid(), secret });
const phoneLink = z.object({ deviceId: z.uuid(), token: secret });

export const registerPc = createServerFn({ method: "POST" }).handler(() => pairing.registerPc());

export const getPcState = createServerFn({ method: "POST" })
  .inputValidator((d) => pcIdentity.parse(d))
  .handler(({ data }) => pairing.pcState(data.deviceId, data.secret));

export const answerPhone = createServerFn({ method: "POST" })
  .inputValidator((d) => pcIdentity.extend({ allow: z.boolean() }).parse(d))
  .handler(({ data }) => pairing.pcAnswerPhone(data.deviceId, data.secret, data.allow));

export const markCommandDone = createServerFn({ method: "POST" })
  .inputValidator((d) => pcIdentity.extend({ commandId: z.uuid() }).parse(d))
  .handler(({ data }) => pairing.pcMarkDone(data.deviceId, data.secret, data.commandId));

export const pairPhone = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ code: z.string().max(40) }).parse(d))
  .handler(async ({ data }) => {
    const code = normalizeCode(data.code);
    return code ? pairing.phonePair(code) : { ok: false as const };
  });

export const getPhoneState = createServerFn({ method: "POST" })
  .inputValidator((d) => phoneLink.parse(d))
  .handler(({ data }) => pairing.phoneState(data.deviceId, data.token));

export const sendCommandToPc = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    phoneLink.extend({ label: z.string().max(120), command: z.string().trim().min(1).max(2000) }).parse(d),
  )
  .handler(({ data }) => pairing.phoneSend(data.deviceId, data.token, data.label, data.command));

export const disconnectPhone = createServerFn({ method: "POST" })
  .inputValidator((d) => phoneLink.parse(d))
  .handler(({ data }) => pairing.phoneDisconnect(data.deviceId, data.token));
