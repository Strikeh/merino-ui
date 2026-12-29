"use client";

import { useState } from "react";
import { Button } from "../button/button";
import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "./collapsible";

export function Example() {
  const [open, setOpen] = useState(false);
  return (
    <Collapsible open={open} onOpenChange={setOpen} className="max-w-md gap-1">
      <CollapsiblePanel clampLines={3}>
        <p>
          You spend the morning at the bench and the afternoon at the oven. We start with flour,
          water and salt, mix and fold a sourdough by hand, then shape a loaf each while the first
          dough rises. After lunch you bake your own bread in a wood-fired oven and make flatbreads
          over the embers. Everything is included, from aprons to tea, and you take home a warm
          loaf, a jar of starter and the recipes. No experience needed; groups stay under eight
          people.
        </p>
      </CollapsiblePanel>
      <CollapsibleTrigger render={<Button variant="link" size="sm" />}>
        {open ? "Show less" : "Show more"}
      </CollapsibleTrigger>
    </Collapsible>
  );
}
