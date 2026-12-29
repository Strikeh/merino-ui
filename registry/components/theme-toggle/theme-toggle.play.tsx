"use client";

import { useState } from "react";
import { TooltipProvider } from "../tooltip/tooltip";
import { ThemeToggle, type ThemeChoice, type ThemeToggleProps } from "./theme-toggle";

type Values = Record<string, string | number | boolean>;

/** The one toggle the settings panel changes. It keeps its choice to itself and themes nothing. */
export function Play({ values }: { values: Values }) {
  const [choice, setChoice] = useState<ThemeChoice>("system");
  return (
    <TooltipProvider>
      <ThemeToggle
        look={values.look as ThemeToggleProps["look"]}
        size={values.size as ThemeToggleProps["size"]}
        value={choice}
        onValueChange={setChoice}
        storageKey={null}
        target={null}
      />
    </TooltipProvider>
  );
}

/** Three joined segments, three separate circles, and one circle that an arrow goes round. */
const looks: Record<string, string> = {
  segmented: "M3 1h36v10H3zM15 1v10M27 1v10",
  icons:
    "M9 3a3 3 0 1 1 0 6a3 3 0 1 1 0-6M21 3a3 3 0 1 1 0 6a3 3 0 1 1 0-6M33 3a3 3 0 1 1 0 6a3 3 0 1 1 0-6",
  cycle: "M21 4a2 2 0 1 1 0 4a2 2 0 1 1 0-4M27 6a6 6 0 1 1-3-5.2M24 -.5v2h-2.5",
};

export function Sample({ value }: { value: string | number }) {
  return (
    <svg
      viewBox="0 -1 42 14"
      className="h-3.5 w-10.5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={looks[value]} />
    </svg>
  );
}
