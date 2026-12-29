import { Button } from "../button/button";
import { ButtonGroup, type ButtonGroupProps } from "./button-group";

type Values = Record<string, string | number | boolean>;

const LABEL = "Time range";

/** The one group the settings panel changes. */
export function Play({ values }: { values: Values }) {
  return (
    <ButtonGroup
      aria-label={LABEL}
      orientation={values.orientation as ButtonGroupProps["orientation"]}
      attached={values.attached === true}
    >
      <Button>Day</Button>
      <Button>Week</Button>
      <Button>Month</Button>
    </ButtonGroup>
  );
}

export function snippet() {
  return { children: "…", props: [`aria-label="${LABEL}"`] };
}
