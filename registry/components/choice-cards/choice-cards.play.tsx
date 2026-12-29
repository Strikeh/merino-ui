import { ChoiceCard, ChoiceCards } from "./choice-cards";

type Values = Record<string, string | number | boolean>;

/**
 * The component lays out one column below the sm breakpoint of its window, and the frame beside the
 * open panel is narrower than that, so the chosen columns would never show.
 */
const wide: Record<number, string> = {
  2: "min-[28rem]:[&_[data-slot=choice-cards-list]]:grid-cols-2",
  3: "min-[28rem]:[&_[data-slot=choice-cards-list]]:grid-cols-3",
};

export function Play({ values }: { values: Values }) {
  const type = values.type === "checkbox" ? "checkbox" : "radio";
  return (
    <ChoiceCards
      // A list of cards and a single card keep different kinds of value.
      key={type}
      {...(type === "checkbox" ? { type, defaultValue: ["team"] } : { type, defaultValue: "team" })}
      legend="Plan"
      columns={Number(values.columns) as 1 | 2 | 3}
      invalid={values.invalid === true}
      disabled={values.disabled === true}
      className={`w-full max-w-md ${wide[Number(values.columns)] ?? ""}`}
    >
      <ChoiceCard value="solo" title="Solo" hint="One person." />
      <ChoiceCard value="team" title="Team" hint="Up to ten." />
      <ChoiceCard value="scale" title="Scale" hint="No limit." />
    </ChoiceCards>
  );
}

export function snippet() {
  return { children: "…" };
}
