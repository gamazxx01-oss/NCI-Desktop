import { describe, expect, it } from "vitest";
import { analyzeBeeps, describeBeeps } from "@/lib/beep-detector";

const FRAME = 20;
const QUIET = 12;
const LOUD = 200;

/** Builds an envelope from [level, milliseconds] segments. */
function envelope(segments: [number, number][]): number[] {
  return segments.flatMap(([level, ms]) => Array.from({ length: ms / FRAME }, () => level));
}

describe("beep detector", () => {
  it("counts three short beeps", () => {
    const levels = envelope([
      [QUIET, 400],
      [LOUD, 200],
      [QUIET, 200],
      [LOUD, 200],
      [QUIET, 200],
      [LOUD, 200],
      [QUIET, 400],
    ]);
    const result = analyzeBeeps(levels, FRAME);
    expect(result.groups).toEqual([["curto", "curto", "curto"]]);
    expect(describeBeeps(result)).toBe("3 bips curtos");
  });

  it("tells a long beep from short ones", () => {
    const levels = envelope([
      [QUIET, 300],
      [LOUD, 800],
      [QUIET, 200],
      [LOUD, 160],
      [QUIET, 200],
      [LOUD, 160],
      [QUIET, 300],
    ]);
    const result = analyzeBeeps(levels, FRAME);
    expect(result.groups).toEqual([["longo", "curto", "curto"]]);
    expect(describeBeeps(result)).toBe("1 bip longo, depois 2 bips curtos");
  });

  it("notices a pattern that repeats after a pause", () => {
    const once: [number, number][] = [
      [LOUD, 200],
      [QUIET, 200],
      [LOUD, 200],
      [QUIET, 1600],
    ];
    const result = analyzeBeeps(envelope([[QUIET, 300], ...once, ...once]), FRAME);
    expect(result.groups).toEqual([
      ["curto", "curto"],
      ["curto", "curto"],
    ]);
    expect(result.repeats).toBe(true);
    expect(describeBeeps(result)).toBe("2 bips curtos (o padrão se repete)");
  });

  it("keeps different groups apart", () => {
    const levels = envelope([
      [QUIET, 300],
      [LOUD, 200],
      [QUIET, 1400],
      [LOUD, 200],
      [QUIET, 200],
      [LOUD, 200],
      [QUIET, 300],
    ]);
    expect(describeBeeps(analyzeBeeps(levels, FRAME))).toBe("1 bip curto — pausa — 2 bips curtos");
  });

  it("hears nothing in a quiet room or steady hum", () => {
    const hum = Array.from({ length: 200 }, (_, i) => 30 + (i % 5));
    expect(analyzeBeeps(hum, FRAME).beeps).toEqual([]);
    expect(describeBeeps(analyzeBeeps(hum, FRAME))).toBe("Nenhum bip detectado");
  });

  it("ignores a click that is too short to be a beep", () => {
    const levels = envelope([
      [QUIET, 400],
      [LOUD, 40],
      [QUIET, 400],
    ]);
    expect(analyzeBeeps(levels, FRAME).beeps).toEqual([]);
  });
});
