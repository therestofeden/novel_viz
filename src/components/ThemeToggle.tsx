import { Moon, Sun } from "lucide-react";

import { useTheme } from "@/hooks/useTheme";
import { cn } from "@/lib/utils";

/** Sun / moon switch for the page headers. Choice is remembered per browser. */
export function ThemeToggle({ className }: { className?: string }) {
  const { dark, toggle } = useTheme();
  const label = dark ? "Switch to light mode" : "Switch to dark mode";
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      title={label}
      className={cn(
        "flex min-h-[44px] min-w-[44px] items-center justify-center text-foreground transition-colors hover:bg-foreground/[0.06]",
        className,
      )}
    >
      {dark ? <Sun className="h-4 w-4" aria-hidden="true" /> : <Moon className="h-4 w-4" aria-hidden="true" />}
    </button>
  );
}

export default ThemeToggle;
