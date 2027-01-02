"use client";

import { useState } from "react";
import "./list-enter-leave.css";
import { useLeaving } from "./list-enter-leave";

export function Row({
  label,
  still,
  leaving,
  onGone,
}: {
  label: string;
  /** True for a row that is there on the first render: it does not unfold. */
  still?: boolean;
  leaving: boolean;
  onGone: () => void;
}) {
  const ref = useLeaving<HTMLLIElement>(leaving, onGone);
  return (
    <li
      ref={ref}
      data-merino-list-item
      data-merino-list-still={still ? "" : undefined}
      data-state={leaving ? "leaving" : undefined}
      inert={leaving}
    >
      <div>
        <div>{label}</div>
      </div>
    </li>
  );
}

/** An example row stays: nothing here asks one to leave. */
const stays = () => {};

export function Messages({ first }: { first: string[] }) {
  const [addedCount, setAddedCount] = useState(0);
  const rows = [
    ...first.map((label) => ({ label, still: true })),
    ...Array.from({ length: addedCount }, (_, index) => ({
      label: `New message ${index + 1}`,
      still: false,
    })),
  ];
  return (
    <>
      <button type="button" onClick={() => setAddedCount(addedCount + 1)}>
        Add a message
      </button>
      <ul>
        {rows.map((row, id) => (
          <Row key={id} {...row} leaving={false} onGone={stays} />
        ))}
      </ul>
    </>
  );
}
