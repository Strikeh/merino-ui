"use client";

import "./list-enter-leave.css";
import { useLeaving } from "./list-enter-leave";

export function Row({
  label,
  leaving,
  onGone,
}: {
  label: string;
  leaving: boolean;
  onGone: () => void;
}) {
  const ref = useLeaving<HTMLLIElement>(leaving, onGone);
  return (
    <li
      ref={ref}
      data-merino-list-item
      data-state={leaving ? "leaving" : undefined}
      inert={leaving}
    >
      <div>{label}</div>
    </li>
  );
}
