import {
  Accordion,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
  type AccordionProps,
} from "./accordion";

type Values = Record<string, string | number | boolean>;

/** The one accordion the settings panel changes. */
export function Play({ values }: { values: Values }) {
  const multiple = values.multiple === true;
  return (
    <Accordion
      // Both start open where several may, so the setting shows without a press; defaultValue is
      // read once.
      key={String(multiple)}
      className="w-full max-w-sm"
      variant={values.variant as AccordionProps["variant"]}
      multiple={multiple}
      disabled={values.disabled === true}
      defaultValue={multiple ? ["shipping", "returns"] : ["shipping"]}
    >
      <AccordionItem value="shipping">
        <AccordionTrigger>Shipping and delivery</AccordionTrigger>
        <AccordionPanel>Orders leave the warehouse within two working days.</AccordionPanel>
      </AccordionItem>
      <AccordionItem value="returns">
        <AccordionTrigger>Returns</AccordionTrigger>
        <AccordionPanel>Send an unused item back within 30 days.</AccordionPanel>
      </AccordionItem>
    </Accordion>
  );
}

/** Lines between items, or a box around each. */
const looks: Record<string, string> = {
  divided: "M2 3h24M2 9h24M2 15h24",
  card: "M2 2h24v5H2zM2 11h24v5H2z",
};

export function Sample({ value }: { value: string | number }) {
  return (
    <svg
      viewBox="0 0 28 18"
      className="h-4.5 w-7"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={looks[value]} />
    </svg>
  );
}

export function snippet() {
  return { children: "…" };
}
