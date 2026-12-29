"use client";

import { useState } from "react";
import * as Menu from "../dropdown-menu/dropdown-menu";
import { SplitButton } from "./split-button";

const ways: Record<string, string> = {
  merge: "Merge",
  squash: "Squash and merge",
  rebase: "Rebase and merge",
};

export function Example() {
  const [way, setWay] = useState("merge");
  const [done, setDone] = useState("");
  return (
    <div className="grid justify-items-start gap-3">
      <SplitButton
        variant="primary"
        menuLabel="Choose how to merge"
        onClick={() => setDone(`${ways[way]}: done.`)}
        menu={
          <Menu.DropdownMenuRadioGroup value={way} onValueChange={setWay}>
            {Object.entries(ways).map(([value, label]) => (
              <Menu.DropdownMenuRadioItem key={value} value={value}>
                {label}
              </Menu.DropdownMenuRadioItem>
            ))}
          </Menu.DropdownMenuRadioGroup>
        }
      >
        {ways[way]}
      </SplitButton>
      <p className="text-ui-sm text-fg-muted" aria-live="polite">
        {done || "The button does what you picked last."}
      </p>
    </div>
  );
}
