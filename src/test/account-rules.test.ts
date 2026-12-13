import { describe, expect, it } from "vitest";
import { bearerToken } from "@/lib/chat-auth.server";
import { passwordProblem } from "@/lib/password-rules";
import { DEFAULT_THEME, isDark } from "@/lib/theme";

describe("theme", () => {
  it("is black unless the person chooses otherwise", () => {
    expect(DEFAULT_THEME).toBe("dark");
  });
  it("follows the device only when the choice is system", () => {
    expect(isDark("system", true)).toBe(true);
    expect(isDark("system", false)).toBe(false);
    expect(isDark("dark", false)).toBe(true);
    expect(isDark("light", true)).toBe(false);
  });
});

describe("password rule", () => {
  it("refuses short passwords and ones without a letter or a number", () => {
    expect(passwordProblem("abc12345")).not.toBeNull();
    expect(passwordProblem("abcdefghijkl")).not.toBeNull();
    expect(passwordProblem("123456789012")).not.toBeNull();
  });
  it("accepts ten characters with letters and numbers", () => {
    expect(passwordProblem("computador2026")).toBeNull();
  });
});

describe("chat sign-in check", () => {
  it("treats a missing or malformed header as signed out", () => {
    expect(bearerToken(null)).toBeNull();
    expect(bearerToken("Basic abc")).toBeNull();
    expect(bearerToken("Bearer not-a-token")).toBeNull();
    expect(bearerToken("Bearer a.b.c")).toBe("a.b.c");
  });
});
