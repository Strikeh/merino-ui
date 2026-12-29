"use client";

import { useState } from "react";
import { Accordion, AccordionItem, AccordionPanel, AccordionTrigger } from "./accordion";

export function Example() {
  const [open, setOpen] = useState<string[]>(["plan"]);
  return (
    <div className="grid max-w-xl gap-3">
      <Accordion value={open} onValueChange={setOpen}>
        <AccordionItem value="plan">
          <AccordionTrigger>Choose a plan</AccordionTrigger>
          <AccordionPanel>The Team plan costs 12 euros per seat and month.</AccordionPanel>
        </AccordionItem>
        <AccordionItem value="payment">
          <AccordionTrigger>Add a payment method</AccordionTrigger>
          <AccordionPanel>Pay by card or by SEPA direct debit.</AccordionPanel>
        </AccordionItem>
      </Accordion>
      <p className="text-ui-sm text-fg-muted" aria-live="polite">
        {open.length === 0 ? "No step is open." : `Open step: ${open.join(", ")}.`}
      </p>
    </div>
  );
}
