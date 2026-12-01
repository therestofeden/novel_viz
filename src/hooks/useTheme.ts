import { useCallback, useEffect, useState } from "react";

/**
 * Light / dark theme (2026-12-01). Dark mode is "Paper & ink" inverted: the
 * navy ink becomes the page and the paper becomes the ink (tokens in the
 * .dark block of index.css). An explicit choice is stored in localStorage;
 * without one the app follows the system setting and keeps following it.
 * public/theme-init.js applies the same rule before first paint.
 */
export type ThemeChoice = "light" | "dark" | "system";

const KEY = "nv-theme";

function systemDark(): boolean {
  return typeof window !== "undefined" && !!window.matchMedia?.("(prefers-color-scheme: dark)").matches;
}

function readChoice(): ThemeChoice {
  try {
    const v = window.localStorage.getItem(KEY);
    return v === "light" || v === "dark" ? v : "system";
  } catch {
    return "system";
  }
}

/** Sets or clears the .dark class; returns whether dark is now on. */
export function applyTheme(choice: ThemeChoice): boolean {
  const dark = choice === "dark" || (choice === "system" && systemDark());
  const root = document.documentElement;
  root.classList.toggle("dark", dark);
  root.style.colorScheme = dark ? "dark" : "light";
  return dark;
}

export function useTheme() {
  const [choice, setChoice] = useState<ThemeChoice>(readChoice);
  const [dark, setDark] = useState(
    () => typeof document !== "undefined" && document.documentElement.classList.contains("dark"),
  );

  useEffect(() => {
    setDark(applyTheme(choice));
    if (choice !== "system") return;
    const mq = window.matchMedia?.("(prefers-color-scheme: dark)");
    if (!mq) return;
    const follow = () => setDark(applyTheme("system"));
    mq.addEventListener?.("change", follow);
    return () => mq.removeEventListener?.("change", follow);
  }, [choice]);

  const set = useCallback((c: ThemeChoice) => {
    try {
      if (c === "system") window.localStorage.removeItem(KEY);
      else window.localStorage.setItem(KEY, c);
    } catch {
      /* private mode: the choice lasts for this visit */
    }
    setChoice(c);
  }, []);

  const toggle = useCallback(() => set(dark ? "light" : "dark"), [dark, set]);

  return { choice, dark, set, toggle };
}
