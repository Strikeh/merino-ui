"use client";

import { Steps } from "./steps";

type Values = Record<string, string | number | boolean>;

const steps = [{ label: "Account" }, { label: "Workspace" }, { label: "Invite team" }];

/** The one row or column of steps the settings panel changes. */
export function Play({ values }: { values: Values }) {
  const vertical = values.orientation === "vertical";
  return (
    <div className={vertical ? undefined : "w-full max-w-lg"}>
      <Steps
        steps={steps}
        current={Number(values.current)}
        orientation={values.orientation as "horizontal" | "vertical"}
        label="Workspace setup"
      />
    </div>
  );
}

export function snippet() {
  return { props: ["steps={steps}"] };
}
