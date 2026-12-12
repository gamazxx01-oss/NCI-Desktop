import { describe, expect, it } from "vitest";
import { solutionsInAnswer, videosNoticeText, withoutSolutionMarkers } from "@/lib/solution-links";
import { SOLUTIONS } from "@/lib/solutions";

describe("solution markers in an answer", () => {
  it("finds the solution the answer points at", () => {
    const found = solutionsInAnswer("O vídeo está logo abaixo.\n[[solucao:tela-azul]]");
    expect(found.map((s) => s.slug)).toEqual(["tela-azul"]);
    expect(found[0]?.video).toBeTruthy();
  });

  it("ignores names that are not a real solution and repeats", () => {
    const found = solutionsInAnswer("[[solucao:nao-existe]] [[solucao:nao-liga]] [[solucao:nao-liga]]");
    expect(found.map((s) => s.slug)).toEqual(["nao-liga"]);
  });

  it("hides the marker from the person, even half-typed while the answer arrives", () => {
    expect(withoutSolutionMarkers("Veja abaixo.\n[[solucao:tela-azul]]")).toBe("Veja abaixo.");
    expect(withoutSolutionMarkers("Veja abaixo.\n[[soluc")).toBe("Veja abaixo.");
  });
});

describe("videos notice", () => {
  it("names exactly the solutions that have a video", () => {
    const text = videosNoticeText();
    for (const solution of SOLUTIONS) {
      expect(text.includes(solution.title)).toBe(Boolean(solution.video));
    }
    expect(text).toContain("trabalhando");
  });
});
