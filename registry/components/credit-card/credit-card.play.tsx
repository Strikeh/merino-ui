"use client";

import {
  CreditCard,
  type CreditCardBand,
  type CreditCardHue,
  type CreditCardMark,
  type CreditCardVariant,
} from "./credit-card";

type Values = Record<string, string | number | boolean>;

const card = {
  company: "Larkmoor",
  number: "5210 4478 9036 4821",
  holder: "Noor Vermeer",
  expires: "08/29",
};

const backdrop =
  "bg-linear-to-r from-(--merino-info-300) via-(--merino-danger-200) to-(--merino-warning-300)";

/** The one card the settings panel changes. Glass lies on colour, or there would be nothing to see through it. */
export function Play({ values }: { values: Values }) {
  const variant = values.variant as CreditCardVariant;
  return (
    <div
      className={`flex max-w-full justify-center rounded-card p-4 ${variant === "glass" ? backdrop : ""}`}
    >
      <CreditCard
        {...card}
        variant={variant}
        band={values.band as CreditCardBand}
        hue={values.hue as CreditCardHue}
        width={Number(values.width)}
        masked={values.masked === true}
        contactless={values.contactless === true}
        mark={values.mark as CreditCardMark}
      />
    </div>
  );
}

/** How the panel draws a look: the card itself, too small for words. A width stays its number. */
export function Sample({ prop, value }: { prop: string; value: string | number }) {
  if (prop !== "variant") return value;
  return (
    <span className={value === "glass" ? `rounded-control p-0.5 ${backdrop}` : undefined}>
      <CreditCard
        variant={value as CreditCardVariant}
        hue="iris"
        width={value === "glass" ? 44 : 48}
        contactless={false}
      />
    </span>
  );
}

export function snippet(values: Values) {
  return {
    props: Object.entries(card).map(([prop, value]) => `${prop}="${value}"`),
    composite: { width: [["width", Number(values.width)]] as [string, number][] },
  };
}
