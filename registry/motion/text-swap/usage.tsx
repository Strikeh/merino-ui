import { TextSwap } from "./text-swap";
import "./text-swap.css";

export function SaveStatus({ saved }: { saved: boolean }) {
  return (
    <p aria-live="polite">
      <TextSwap text={saved ? "Saved" : "Unsaved"} />
    </p>
  );
}
