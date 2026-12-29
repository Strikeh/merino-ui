"use client";

import { Kbd, type KbdPlatform } from "./kbd";

/** The one shortcut the settings panel changes. */
export function Play({ values }: { values: Record<string, string | number | boolean> }) {
  return <Kbd keys="Mod K" platform={values.platform as KbdPlatform} />;
}

export function snippet() {
  return { props: ['keys="Mod K"'] };
}
