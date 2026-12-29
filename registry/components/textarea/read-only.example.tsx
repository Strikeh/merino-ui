"use client";

import { useState } from "react";
import { Button } from "../button/button";
import { Textarea } from "./textarea";

export function Example() {
  const [unlocked, setUnlocked] = useState(false);
  const [note, setNote] = useState("Leave the parcel with the neighbour at number 12.");
  return (
    <div className="w-full grid max-w-md justify-items-start gap-3">
      <Textarea
        label="Delivery note"
        value={note}
        onValueChange={setNote}
        readOnly={!unlocked}
        description={unlocked ? "Press Done to lock it." : "Read only. You can still select it."}
      />
      <Button onClick={() => setUnlocked(!unlocked)}>{unlocked ? "Done" : "Edit note"}</Button>
    </div>
  );
}
