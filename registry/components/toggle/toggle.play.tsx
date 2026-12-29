"use client";

import { useState } from "react";
import { Toggle, ToggleGroup, ToggleGroupItem, type ToggleProps } from "./toggle";

type Values = Record<string, string | number | boolean>;

function BoldIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      className="size-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M4.5 3h4a2.5 2.5 0 0 1 0 5h-4zM4.5 8h4.5a2.5 2.5 0 0 1 0 5H4.5z" />
    </svg>
  );
}

const styles = [
  { value: "bold", label: "Bold", letter: "B" },
  { value: "italic", label: "Italic", letter: "I" },
  { value: "underline", label: "Underline", letter: "U" },
];

/** The one toggle, or one group of them, that the settings panel changes. */
export function Play({
  values,
  onChange,
}: {
  values: Values;
  onChange: (prop: string, value: boolean) => void;
}) {
  const [chosen, setChosen] = useState(["bold"]);
  const size = values.size as ToggleProps["size"];
  const iconOnly = values.iconOnly === true;
  const disabled = values.disabled === true;
  const multiple = values.multiple === true;

  if (values.orientation === "single")
    return (
      <Toggle
        size={size}
        pressed={values.pressed === true}
        onPressedChange={(pressed) => onChange("pressed", pressed)}
        disabled={disabled}
        {...(iconOnly ? { iconOnly, "aria-label": "Bold" } : null)}
      >
        {iconOnly ? <BoldIcon /> : "Bold"}
      </Toggle>
    );
  return (
    <ToggleGroup
      aria-label="Text style"
      size={size}
      orientation={values.orientation as "horizontal" | "vertical"}
      multiple={multiple}
      disabled={disabled}
      // A group that allows one keeps only the first of several chosen before.
      value={multiple ? chosen : chosen.slice(0, 1)}
      onValueChange={setChosen}
    >
      {styles.map((style) => (
        <ToggleGroupItem
          key={style.value}
          value={style.value}
          {...(iconOnly ? { iconOnly, "aria-label": style.label } : null)}
        >
          {iconOnly ? <span aria-hidden="true">{style.letter}</span> : style.label}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}

export function snippet(values: Values) {
  return values.iconOnly === true
    ? { children: "<BoldIcon />", props: [`aria-label="Bold"`] }
    : { children: "Bold" };
}
