"use client";

import { useState } from "react";
import { ChoiceCard, ChoiceCards } from "./choice-cards";

export function Example() {
  const [plan, setPlan] = useState("team");
  return (
    <div className="grid max-w-xl gap-3">
      <ChoiceCards legend="Plan" value={plan} onValueChange={setPlan} columns={2}>
        <ChoiceCard value="solo" title="Solo" hint="One person." price="€9 / month" />
        <ChoiceCard value="team" title="Team" hint="Up to ten people." price="€29 / month" />
      </ChoiceCards>
      <p className="text-ui-sm text-fg-muted">You chose {plan === "solo" ? "Solo" : "Team"}.</p>
    </div>
  );
}
