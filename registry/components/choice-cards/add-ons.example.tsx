"use client";

import { useState } from "react";
import { ChoiceCard, ChoiceCards } from "./choice-cards";

export function Example() {
  const [addOns, setAddOns] = useState<string[]>([]);
  return (
    <div className="max-w-xl">
      <ChoiceCards
        type="checkbox"
        legend="Add-ons"
        value={addOns}
        onValueChange={setAddOns}
        error={addOns.length === 0 ? "Pick at least one." : undefined}
        columns={2}
      >
        <ChoiceCard value="backup" title="Backups" hint="Daily, kept for 30 days." price="€5" />
        <ChoiceCard value="sso" title="Single sign-on" hint="Okta, Entra and Google." price="€12" />
      </ChoiceCards>
    </div>
  );
}
