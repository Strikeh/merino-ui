import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/**
 * The foundation's token utilities, named so tailwind-merge sorts them into the right group.
 * Without this `text-ui-sm` (a size) is read as a colour and silently removes `text-accent-fg`.
 */
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: ["ui-xs", "ui-sm", "ui-base", "ui-lg", "ui-xl", "ui-2xl", "ui-3xl", "ui-4xl"],
      shadow: ["ui-xs", "ui-sm", "ui-md", "ui-lg", "ui-lift", "ui-float"],
      radius: [
        "control",
        "button",
        "card",
        "overlay",
        "menu",
        "menu-item",
        "toast",
        "checkbox",
        "piece",
        "round",
      ],
      leading: ["ui-body", "ui-title"],
      tracking: ["ui-body", "ui-title"],
      ease: ["ui-standard", "ui-enter", "ui-exit"],
      font: ["ui", "display", "code"],
    },
  },
});

/** Joins class names and resolves Tailwind conflicts so the last utility wins. */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
