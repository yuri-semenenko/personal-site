"use client";

import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";
import type { UiModel } from "@/content/types";

type Props = {
  a11y: Pick<UiModel["a11y"], "switchToLightTheme" | "switchToDarkTheme">;
};

export function ThemeToggle({ a11y }: Props) {
  const { resolvedTheme, setTheme } = useTheme();

  // The accessible name is CSS-driven (like the icons) instead of derived from
  // `resolvedTheme`: that value is undefined while rendering on the server, so an
  // aria-label computed from it would be baked into the static HTML for the wrong
  // theme and never corrected after hydration.
  return (
    <button
      type="button"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-border bg-card text-foreground transition-colors hover:bg-accent hover:text-accent-foreground hover:cursor-pointer max-lg:touch-target"
    >
      <Sun aria-hidden className="h-4 w-4 dark:hidden" />
      <Moon aria-hidden className="hidden h-4 w-4 dark:inline" />
      <span className="sr-only dark:hidden">{a11y.switchToDarkTheme}</span>
      <span className="sr-only hidden dark:inline">{a11y.switchToLightTheme}</span>
    </button>
  );
}
