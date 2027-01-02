"use client";

import { StatItem, type StatDirection, type StatVariant } from "./stat";

type Values = Record<string, string | number | boolean>;

const changes: Record<StatDirection, string> = { up: "+12.4%", down: "-12.4%", flat: "0%" };

const facts = (values: Values) => ({
  label: "Revenue",
  value: "EUR 48,200",
  change: changes[values.direction as StatDirection],
});

/** The one figure the settings panel changes. */
export function Play({ values }: { values: Values }) {
  return (
    <div className="w-full max-w-60">
      <StatItem
        {...facts(values)}
        note="vs last month"
        direction={values.direction as StatDirection}
        variant={values.variant as StatVariant}
        loading={values.loading === true}
      />
    </div>
  );
}

const frames: Record<string, string> = {
  plain: "border-transparent",
  outline: "border-border-strong",
  raised: "border-hairline bg-surface shadow-ui-md",
};

export function Sample({ value }: { value: string | number }) {
  return (
    <span
      className={`block rounded-control border px-2 text-ui-sm font-semibold text-fg ${frames[value]}`}
    >
      48k
    </span>
  );
}

export function snippet(values: Values) {
  return {
    name: "StatItem",
    props: Object.entries(facts(values)).map(([name, value]) => `${name}="${value}"`),
  };
}
