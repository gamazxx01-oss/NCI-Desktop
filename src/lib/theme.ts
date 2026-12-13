import { useEffect, useState } from "react";

/** The one place that knows the colour theme: the choice, where it is kept and how it reaches the page. */

export type ThemeChoice = "system" | "dark" | "light";
export const THEME_KEY = "gci.theme";
export const DEFAULT_THEME: ThemeChoice = "dark";

export function isThemeChoice(value: unknown): value is ThemeChoice {
  return value === "system" || value === "dark" || value === "light";
}

/** Whether the page is drawn dark for a choice, given what the device prefers. */
export function isDark(choice: ThemeChoice, systemPrefersDark: boolean): boolean {
  return choice === "dark" || (choice === "system" && systemPrefersDark);
}

/** Runs in the head before the first paint, so a saved choice never flashes the other theme. */
export const THEME_SCRIPT = `(function(){try{var c=localStorage.getItem(${JSON.stringify(THEME_KEY)})||${JSON.stringify(DEFAULT_THEME)};var d=c==="dark"||(c==="system"&&matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.classList.toggle("dark",d)}catch(e){}})()`;

function readTheme(): ThemeChoice {
  try {
    const saved = window.localStorage.getItem(THEME_KEY);
    return isThemeChoice(saved) ? saved : DEFAULT_THEME;
  } catch {
    return DEFAULT_THEME;
  }
}

function applyTheme(choice: ThemeChoice) {
  const systemDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  document.documentElement.classList.toggle("dark", isDark(choice, systemDark));
}

/** Keeps the page in step with the device when the choice is "system". Call from an effect. */
export function watchSystemTheme(): () => void {
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  const sync = () => applyTheme(readTheme());
  sync();
  media.addEventListener("change", sync);
  return () => media.removeEventListener("change", sync);
}

export function useTheme() {
  const [choice, setChoice] = useState<ThemeChoice>(DEFAULT_THEME);
  useEffect(() => setChoice(readTheme()), []);
  const choose = (next: ThemeChoice) => {
    try {
      window.localStorage.setItem(THEME_KEY, next);
    } catch {
      // Storage blocked: the choice still holds until the page closes.
    }
    applyTheme(next);
    setChoice(next);
  };
  return { choice, choose };
}
