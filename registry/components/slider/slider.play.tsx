import { Slider } from "./slider";

type Values = Record<string, string | number | boolean>;

const LABEL = "Volume";

export function Play({ values }: { values: Values }) {
  const vertical = values.orientation === "vertical";
  return (
    <div className={vertical ? "flex h-56 justify-center" : "w-full max-w-xs"}>
      <Slider
        label={LABEL}
        defaultValue={40}
        size={values.size as "sm" | "md" | "lg"}
        orientation={vertical ? "vertical" : "horizontal"}
        showValue={values.showValue === true}
        disabled={values.disabled === true}
      />
    </div>
  );
}

export function snippet() {
  return { props: [`label="${LABEL}"`] };
}
