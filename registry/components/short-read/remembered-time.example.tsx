"use client";

import { useState, useSyncExternalStore } from "react";
import { Read, ShortRead, type ShortReadValue } from "./short-read";

const KEY = "reading-time";

// The stored time changes only through this page, so there is nothing to subscribe to.
const subscribe = () => () => {};
const stored = (): number => Number(window.localStorage.getItem(KEY));

export function Example() {
  // The server does not know the reader's time, so it sends the whole text.
  const saved = useSyncExternalStore(subscribe, stored, () => 0);
  const [chosen, setChosen] = useState<ShortReadValue>();
  const value = chosen ?? (saved > 0 ? saved : "all");
  return (
    <ShortRead
      value={value}
      onValueChange={(next) => {
        setChosen(next);
        window.localStorage.setItem(KEY, String(next));
      }}
      className="w-full max-w-md"
    >
      <h3>This week in the garden</h3>
      <p>
        <Read level={1}>Frost is due on Thursday night, so cover the young plants.</Read>{" "}
        <Read level={2}>Water in the morning, when less of it is lost to the sun.</Read>{" "}
        <Read level={3}>The last beans can stay on the plant until they rattle in the pod.</Read>
      </p>
      <p>
        <Read level={2}>Lift the potatoes before the soil turns heavy.</Read>{" "}
        <Read level={3}>Leave a few leaves on the beds for the hedgehogs.</Read>
      </p>
    </ShortRead>
  );
}
