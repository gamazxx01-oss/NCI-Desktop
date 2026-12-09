import { describe, expect, it } from "vitest";
import { CODE_WINDOW_MS, msUntilNextCode, normalizeCode, pairingCode } from "@/lib/pairing-code";
import { extractCommands } from "@/lib/commands";

const SEED = "seed-of-one-pc";
const START = 1_800_000_000_000; // a moment exactly on a 30-second boundary

describe("PC connection code", () => {
  it("looks like PC- followed by six digits", async () => {
    expect(await pairingCode(SEED, START)).toMatch(/^PC-\d{6}$/);
  });

  it("stays the same for 30 seconds and then changes", async () => {
    expect(START % CODE_WINDOW_MS).toBe(0);
    const first = await pairingCode(SEED, START);
    expect(await pairingCode(SEED, START + 29_999)).toBe(first);
    const codes = new Set<string>();
    for (let i = 0; i < 6; i++) codes.add(await pairingCode(SEED, START + i * 30_000));
    expect(codes.size).toBe(6);
  });

  it("counts down the 30 seconds", () => {
    expect(msUntilNextCode(START)).toBe(30_000);
    expect(msUntilNextCode(START + 12_000)).toBe(18_000);
  });

  it("gives different PCs different codes", async () => {
    expect(await pairingCode(SEED, START)).not.toBe(await pairingCode("another-pc", START));
  });

  it("understands the code however the person types it", () => {
    expect(normalizeCode("PC-450910")).toBe("PC-450910");
    expect(normalizeCode("pc 450 910")).toBe("PC-450910");
    expect(normalizeCode("450910")).toBe("PC-450910");
    expect(normalizeCode("45091")).toBeNull();
    expect(normalizeCode("PC-4509101")).toBeNull();
  });
});

describe("commands in an answer", () => {
  it("takes each code block as one command", () => {
    const answer = "Abra o Prompt e rode:\n\n```cmd\nsfc /scannow\n```\n\nDepois:\n\n```\nchkdsk C: /f\n```\n\ne `ipconfig` não conta.";
    expect(extractCommands(answer)).toEqual(["sfc /scannow", "chkdsk C: /f"]);
  });

  it("finds nothing in an answer without commands", () => {
    expect(extractCommands("Desligue e ligue de novo.")).toEqual([]);
  });
});
