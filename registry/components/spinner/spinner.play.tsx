"use client";

import { Spinner } from "./spinner";

type Values = Record<string, string | number | boolean>;

const LABEL = "Loading invoices";

/** The one spinner the settings panel changes. */
export function Play({ values }: { values: Values }) {
  return (
    <Spinner
      label={LABEL}
      size={values.size as "sm" | "md" | "lg"}
      showLabel={values.showLabel === true}
    />
  );
}

export function snippet() {
  return { props: [`label="${LABEL}"`] };
}
