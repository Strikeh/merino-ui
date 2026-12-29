import { Radio, RadioGroup } from "./radio-group";

type Values = Record<string, string | number | boolean>;

export function Play({ values }: { values: Values }) {
  return (
    <RadioGroup
      legend="Plan"
      defaultValue="team"
      orientation={values.orientation as "vertical" | "horizontal"}
      invalid={values.invalid === true}
      disabled={values.disabled === true}
    >
      <Radio value="free" label="Free" />
      <Radio value="team" label="Team" />
      <Radio value="scale" label="Scale" />
    </RadioGroup>
  );
}

export function snippet() {
  return { children: "…" };
}
