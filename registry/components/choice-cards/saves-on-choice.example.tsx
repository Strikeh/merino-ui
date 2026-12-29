"use client";

import { useRef, useState } from "react";
import { ChoiceCard, ChoiceCards } from "./choice-cards";

export function Example() {
  const [choice, setChoice] = useState("weekly");
  const [saving, setSaving] = useState(false);
  const latest = useRef(0);

  async function choose(next: string) {
    const request = ++latest.current;
    setChoice(next);
    setSaving(true);
    await new Promise((resolve) => setTimeout(resolve, 1200));
    // A newer choice is still on its way, so this answer no longer says anything.
    if (request === latest.current) setSaving(false);
  }

  return (
    <div className="grid w-full max-w-md gap-3">
      <ChoiceCards
        legend="Email summary"
        value={choice}
        onValueChange={(next) => void choose(next)}
      >
        <ChoiceCard value="daily" title="Daily" hint="Every morning at 8." />
        <ChoiceCard value="weekly" title="Weekly" hint="On Monday mornings." />
      </ChoiceCards>
      <p className="text-ui-sm text-fg-muted" aria-live="polite">
        {saving ? "Saving your choice." : "Your choice is saved."}
      </p>
    </div>
  );
}
