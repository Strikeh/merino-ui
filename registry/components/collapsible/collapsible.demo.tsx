import { useState } from "react";
import { Button } from "../button/button";
import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "./collapsible";

/** `open` starts the first collapsible open, so a snapshot can capture it. */
export function Demo({ open }: { open?: boolean }) {
  const [reading, setReading] = useState(false);
  return (
    <div className="grid max-w-md gap-6">
      <Collapsible defaultOpen={open === true}>
        <CollapsibleTrigger>Advanced options</CollapsibleTrigger>
        <CollapsiblePanel>
          <p className="pt-2">
            Retry failed uploads up to three times, keep a copy of the original file and ask before
            overwriting a file with the same name.
          </p>
        </CollapsiblePanel>
      </Collapsible>
      <Collapsible disabled>
        <CollapsibleTrigger>Team permissions</CollapsibleTrigger>
        <CollapsiblePanel>
          <p className="pt-2">Only workspace owners can change permissions.</p>
        </CollapsiblePanel>
      </Collapsible>
      <Collapsible open={reading} onOpenChange={setReading} className="gap-1">
        <CollapsiblePanel clampLines={3}>
          <p>
            The cabin sleeps four and looks out over the lake from both floors. Bring boots: the
            last stretch of road is gravel, and after rain the path down to the jetty gets slippery.
            Firewood, bikes and a canoe are included. The nearest shop closes at six, so stock up in
            the village on your way in, and leave the key in the box by the door when you go.
          </p>
        </CollapsiblePanel>
        <CollapsibleTrigger render={<Button variant="link" size="sm" />}>
          {reading ? "Show less" : "Show more"}
        </CollapsibleTrigger>
      </Collapsible>
    </div>
  );
}

export const themeProbe = {
  selector: '[data-slot="collapsible-trigger"]',
  hook: "--merino-fg",
  property: "color",
};

export const keyboardPath = [
  { press: "Tab", expectFocus: '[data-slot="collapsible-trigger"]' },
  {
    press: "Enter",
    expectAttr: {
      selector: '[data-slot="collapsible-trigger"]',
      name: "aria-expanded",
      value: "true",
    },
  },
  {
    press: "Space",
    expectAttr: {
      selector: '[data-slot="collapsible-trigger"]',
      name: "aria-expanded",
      value: "false",
    },
  },
];
