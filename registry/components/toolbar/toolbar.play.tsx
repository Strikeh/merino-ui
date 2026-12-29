import {
  Toolbar,
  ToolbarButton,
  ToolbarGroup,
  ToolbarSeparator,
  ToolbarToggle,
  type ToolbarProps,
} from "./toolbar";

type Values = Record<string, string | number | boolean>;

const LABEL = "Document";

/** The one toolbar the settings panel changes. */
export function Play({ values }: { values: Values }) {
  return (
    <Toolbar
      aria-label={LABEL}
      look={values.look as ToolbarProps["look"]}
      size={values.size as ToolbarProps["size"]}
      orientation={values.orientation as ToolbarProps["orientation"]}
      disabled={values.disabled === true}
    >
      <ToolbarGroup aria-label="History">
        <ToolbarButton>Undo</ToolbarButton>
        <ToolbarButton>Redo</ToolbarButton>
      </ToolbarGroup>
      <ToolbarSeparator />
      <ToolbarToggle defaultPressed>Bold</ToolbarToggle>
    </Toolbar>
  );
}

/** Inline lies between two lines of the page; floating casts a shadow over them. */
export function Sample({ value }: { value: string | number }) {
  return (
    <svg viewBox="0 0 36 20" className="h-5 w-9" fill="currentColor">
      <path d="M0 1h36v1H0zM0 18h36v1H0z" opacity="0.35" />
      {value === "floating" ? (
        <rect x="7" y="7" width="26" height="10" rx="3" opacity="0.3" />
      ) : null}
      <rect
        x="5.5"
        y={value === "floating" ? 3.5 : 5.5}
        width="25"
        height="9"
        rx="2.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.25"
      />
    </svg>
  );
}

export function snippet() {
  return { children: "…", props: [`aria-label="${LABEL}"`] };
}
