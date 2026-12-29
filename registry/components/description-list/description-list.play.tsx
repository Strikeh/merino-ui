"use client";

import { DescriptionItem, DescriptionList } from "./description-list";

type Values = Record<string, string | number | boolean>;

const facts = [
  ["Client", "Acme Studio"],
  ["Amount", "€4,820.00"],
  ["Due", "23 Dec 2026"],
  ["Status", "Sent, not opened"],
] as const;

/** The one list of terms the settings panel changes. */
export function Play({ values }: { values: Values }) {
  const columns = Number(values.columns) === 2 ? 2 : 1;
  // The list turns two columns and inline rows on from viewport widths the preview frame is narrower
  // than, so the frame states both or the two settings would change nothing on screen.
  const row =
    columns === 2
      ? "group-data-[layout=inline]/dl:grid group-data-[layout=inline]/dl:grid-cols-[auto_minmax(0,1fr)] group-data-[layout=inline]/dl:gap-2"
      : "group-data-[layout=inline]/dl:grid group-data-[layout=inline]/dl:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] group-data-[layout=inline]/dl:gap-4";
  return (
    <DescriptionList
      layout={values.layout as "inline" | "stacked"}
      columns={columns}
      dividers={values.dividers === true}
      className={columns === 2 ? "w-full max-w-md grid-cols-2 gap-x-4" : "w-full max-w-md"}
    >
      {facts.map(([label, value]) => (
        <DescriptionItem key={label} label={label} className={row}>
          {value}
        </DescriptionItem>
      ))}
    </DescriptionList>
  );
}

export function snippet() {
  return { children: "…" };
}
