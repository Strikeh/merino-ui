"use client";

import { Scene } from "./beam.play";

export function Demo({ open = false }: { open?: boolean }) {
  // Pictures are taken of lines that stand still: what a person with less motion sees.
  return (
    <div data-motion={open ? "reduced" : undefined} className="mx-auto w-full max-w-2xl">
      <Scene />
    </div>
  );
}

export const themeProbe = {
  selector: '[data-slot="beam-line"]',
  hook: "--merino-beam-line",
  property: "stroke",
  open: true,
  accent: false,
};

export const keyboardPath = [
  { press: "Tab", expectFocus: '[data-slot="beam-pause"]' },
  {
    press: "Enter",
    expectAttr: { selector: '[data-slot="beam"]', name: "data-state", value: "paused" },
  },
  {
    press: "Space",
    expectAttr: { selector: '[data-slot="beam"]', name: "data-state", value: "playing" },
  },
];
