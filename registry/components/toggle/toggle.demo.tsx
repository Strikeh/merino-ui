import { useState } from "react";
import { Toggle, ToggleGroup, ToggleGroupItem } from "./toggle";

const join = "round";
const stroke = {
  "aria-hidden": true,
  viewBox: "0 0 16 16",
  className: "size-4",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.75,
  strokeLinecap: "round",
  strokeLinejoin: join,
} as const;

export function Demo() {
  const [align, setAlign] = useState(["left"]);
  return (
    <div className="flex flex-col items-start gap-6">
      <div className="flex flex-wrap items-center gap-3">
        <Toggle defaultPressed pressedLabel="Muted">
          Mute
        </Toggle>
        <Toggle>Follow</Toggle>
        <Toggle disabled>Unavailable</Toggle>
        <Toggle iconOnly aria-label="Bold" defaultPressed>
          <svg {...stroke}>
            <path d="M4.5 3h4a2.5 2.5 0 0 1 0 5h-4zM4.5 8h4.5a2.5 2.5 0 0 1 0 5H4.5z" />
          </svg>
        </Toggle>
      </div>
      <ToggleGroup aria-label="Text alignment" value={align} onValueChange={setAlign}>
        <ToggleGroupItem value="left">Left</ToggleGroupItem>
        <ToggleGroupItem value="center">Center</ToggleGroupItem>
        <ToggleGroupItem value="right">Right</ToggleGroupItem>
      </ToggleGroup>
      <ToggleGroup aria-label="Text style" multiple defaultValue={["bold", "underline"]}>
        <ToggleGroupItem value="bold">Bold</ToggleGroupItem>
        <ToggleGroupItem value="italic">Italic</ToggleGroupItem>
        <ToggleGroupItem value="underline">Underline</ToggleGroupItem>
      </ToggleGroup>
      <ToggleGroup
        aria-label="Shown layers"
        orientation="vertical"
        multiple
        defaultValue={["labels", "traffic"]}
      >
        <ToggleGroupItem value="labels">Labels</ToggleGroupItem>
        <ToggleGroupItem value="routes">Routes</ToggleGroupItem>
        <ToggleGroupItem value="traffic">Traffic</ToggleGroupItem>
      </ToggleGroup>
    </div>
  );
}

export const themeProbe = {
  selector: '[data-slot="toggle"][data-pressed]',
  hook: "--merino-accent-subtle",
  property: "background-color",
  accent: true,
};

export const keyboardPath = [
  { press: "Tab", expectFocus: '[data-slot="toggle"]' },
  {
    press: "Space",
    expectAttr: { selector: '[data-slot="toggle"]', name: "aria-pressed", value: "false" },
  },
];
