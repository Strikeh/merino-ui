"use client";

import { DatePicker } from "./date-picker";

type Values = Record<string, string | number | boolean>;

const LABEL = "Due date";

export function Play({
  values,
  onChange,
}: {
  values: Values;
  onChange: (prop: string, value: boolean) => void;
}) {
  return (
    <div className={`w-full max-w-xs ${values.open === true ? "pb-80" : ""}`}>
      <DatePicker
        label={LABEL}
        size={values.size as "sm" | "md" | "lg"}
        locale={String(values.weekStart)}
        open={values.open === true}
        onOpenChange={(open) => onChange("open", open)}
        invalid={values.invalid === true}
        disabled={values.disabled === true}
      />
    </div>
  );
}

/** The first day of the week follows the locale, so the setting picks one that starts on that day. */
export function snippet(values: Values) {
  // The preview passes a locale at every choice, so the line always names it.
  return {
    props: [`label="${LABEL}"`],
    composite: { weekStart: [["locale", String(values.weekStart)] as [string, string]] },
  };
}
