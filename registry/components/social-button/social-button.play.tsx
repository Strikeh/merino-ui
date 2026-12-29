"use client";

import type { ReactNode } from "react";
import {
  SocialButton,
  type SocialAction,
  type SocialButtonProps,
  type SocialProvider,
  type SocialVariant,
} from "./social-button";

type Values = Record<string, string | number | boolean>;

const threeLooks = new Set(["google", "github", "dribbble"]);
const lookOf = (values: Values) =>
  (threeLooks.has(String(values.provider)) ? values.variant : values.look) as SocialVariant;

/** The one button the settings panel changes. */
export function Play({ values }: { values: Values }) {
  const on = (name: string) => values[name] === true;
  // The panel offers only what the provider allows, which the type cannot see in a settings record.
  const props = {
    provider: values.provider as SocialProvider,
    variant: lookOf(values),
    size: values.size,
    action: values.action as SocialAction,
    iconOnly: on("iconOnly"),
    loading: on("loading"),
    disabled: on("disabled"),
  } as SocialButtonProps;
  return <SocialButton {...props} />;
}

const glyphs: Record<string, ReactNode> = {
  filled: <rect x="1" y="1" width="26" height="12" rx="3" fill="currentColor" />,
  outline: <rect x="1.5" y="1.5" width="25" height="11" rx="2.5" stroke="currentColor" />,
  neutral: <rect x="1" y="1" width="26" height="12" rx="3" fill="currentColor" opacity="0.2" />,
};

/** Each look as the shape every provider gives it; the colours are the provider's. */
export function Sample({ value }: { value: string | number }) {
  return (
    <svg viewBox="0 0 28 14" className="h-3.5 w-7" fill="none">
      {glyphs[value]}
    </svg>
  );
}

/** The look of a provider with two of them is a control of its own, so the line writes it as variant. */
export function snippet(values: Values) {
  const look = String(values.look);
  return {
    composite: { look: look === "outline" ? [] : ([["variant", look]] as [string, string][]) },
  };
}
