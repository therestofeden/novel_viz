// Dark mode before first paint (2026-12-01). Loaded blocking from <head> so a
// dark-mode reader never sees a flash of paper. Lives in a file, not inline,
// because the CSP is script-src 'self'. Same rule as src/hooks/useTheme.ts:
// an explicit choice in localStorage wins, otherwise follow the system.
(function () {
  try {
    var t = localStorage.getItem("nv-theme");
    var dark = t === "dark" || (t !== "light" && window.matchMedia("(prefers-color-scheme: dark)").matches);
    var root = document.documentElement;
    if (dark) root.classList.add("dark");
    root.style.colorScheme = dark ? "dark" : "light";
  } catch (e) {
    /* storage or matchMedia unavailable: stay light */
  }
})();
