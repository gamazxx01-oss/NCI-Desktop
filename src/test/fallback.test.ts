import { describe, expect, it } from "vitest";
import { firstWorking, type AnswerSource } from "@/lib/fallback";

async function* say(...pieces: string[]) {
  for (const piece of pieces) yield piece;
}
async function* limitReached(): AsyncGenerator<string> {
  throw new Error("429");
}
async function collect(text: AsyncIterable<string>) {
  let out = "";
  for await (const piece of text) out += piece;
  return out;
}

describe("firstWorking", () => {
  it("uses the first source while it answers", async () => {
    const sources: AnswerSource[] = [
      { name: "a", open: () => say("olá", " mundo") },
      { name: "b", open: () => say("reserva") },
    ];
    const answer = await firstWorking(sources);
    expect(answer.name).toBe("a");
    expect(await collect(answer.text)).toBe("olá mundo");
  });

  it("hands over to the next source when one hits its limit", async () => {
    const failed: string[] = [];
    const sources: AnswerSource[] = [
      { name: "a", open: limitReached },
      { name: "b", open: limitReached },
      { name: "c", open: () => say("resposta", " da reserva") },
    ];
    const answer = await firstWorking(sources, (name) => failed.push(name));
    expect(answer.name).toBe("c");
    expect(failed).toEqual(["a", "b"]);
    expect(await collect(answer.text)).toBe("resposta da reserva");
  });

  it("fails only when every source fails", async () => {
    await expect(firstWorking([{ name: "a", open: limitReached }, { name: "b", open: () => say() }])).rejects.toThrow();
  });
});
