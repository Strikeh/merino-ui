import { Button } from "../button/button";
import { Backdrop, BackdropPanel, type GlassStrength } from "./backdrop";

type Values = Record<string, string | number | boolean>;

const evening = new URL("./pictures/evening.webp", import.meta.url).href;

export function Play({ values }: { values: Values }) {
  return (
    <Backdrop src={evening} strength={values.strength as GlassStrength} className="max-w-xl">
      <BackdropPanel>
        <p className="text-ui-lg leading-ui-title font-(--merino-weight-title)">
          Cabin by the lake
        </p>
        <p className="text-ui-base leading-ui-body text-fg-muted">Friday to Sunday, two guests.</p>
        <Button variant="primary">Reserve two nights</Button>
      </BackdropPanel>
    </Backdrop>
  );
}

export function snippet() {
  return { children: "…" };
}
