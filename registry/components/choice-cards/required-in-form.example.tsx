"use client";

import { useState, type FormEvent } from "react";
import { Button } from "../button/button";
import { ChoiceCard, ChoiceCards } from "./choice-cards";

export function Example() {
  const [error, setError] = useState<string>();
  const [placed, setPlaced] = useState("");

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = new FormData(event.currentTarget).get("delivery");
    const delivery = typeof value === "string" ? value : "";
    setError(delivery ? undefined : "Choose how to get your order.");
    setPlaced(delivery ? `Order placed: ${delivery}.` : "");
  }

  const forget = () => setError(undefined);

  return (
    <form onSubmit={onSubmit} className="grid w-full max-w-md justify-items-start gap-4">
      <ChoiceCards
        legend="Delivery"
        name="delivery"
        error={error}
        onValueChange={forget}
        className="w-full"
      >
        <ChoiceCard value="pickup" title="Pick up" hint="Ready tomorrow from 10." />
        <ChoiceCard value="courier" title="Courier" hint="In two working days." price="€6" />
      </ChoiceCards>
      <Button type="submit" variant="primary">
        Place order
      </Button>
      <p className="text-ui-sm text-fg-muted" aria-live="polite">
        {placed}
      </p>
    </form>
  );
}
