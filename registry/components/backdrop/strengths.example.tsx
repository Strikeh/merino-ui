import { Backdrop, BackdropPanel, type GlassStrength } from "./backdrop";

const evening = new URL("./pictures/evening.webp", import.meta.url).href;

const strengths: { strength: GlassStrength; title: string; note: string }[] = [
  { strength: "clear", title: "Clear", note: "Most of the picture comes through." },
  { strength: "balanced", title: "Balanced", note: "The standard." },
  { strength: "dense", title: "Dense", note: "For long text." },
];

export function Example() {
  return (
    <Backdrop src={evening} className="max-w-3xl flex-wrap gap-4">
      {strengths.map(({ strength, title, note }) => (
        // A strength is read from the closest element that sets data-glass.
        <BackdropPanel key={strength} data-glass={strength} className="w-48 gap-1">
          <p className="font-(--merino-weight-title)">{title}</p>
          <p className="text-ui-base leading-ui-body text-fg-muted">{note}</p>
        </BackdropPanel>
      ))}
    </Backdrop>
  );
}
