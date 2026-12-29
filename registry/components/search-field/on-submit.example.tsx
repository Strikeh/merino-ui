"use client";

import { useState, type FormEvent } from "react";
import { Button } from "../button/button";
import { SearchField } from "./search-field";

export function Example() {
  const [entry, setEntry] = useState("");
  const [asked, setAsked] = useState("");

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    setAsked(entry.trim());
  }

  return (
    <div className="w-full grid max-w-md gap-3">
      <form role="search" onSubmit={onSubmit} className="flex items-center gap-2">
        <SearchField
          label="Search orders"
          placeholder="Order or name"
          value={entry}
          onValueChange={setEntry}
          onClear={() => setAsked("")}
          className="min-w-0 flex-1"
        />
        <Button type="submit">Search</Button>
      </form>
      <p className="text-ui-sm text-fg-muted" aria-live="polite">
        {asked ? `Showing orders for “${asked}”.` : "Press Enter or Search to look."}
      </p>
    </div>
  );
}
