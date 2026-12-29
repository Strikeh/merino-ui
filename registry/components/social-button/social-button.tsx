"use client";

import { useId, type ReactNode } from "react";
import { cn } from "@merino-ui/core";
import { Button, type ButtonProps } from "../button/button";
import {
  socialBrands,
  type FlatMark,
  type GradientMark,
  type SocialLook,
  type SocialPaint,
  type SocialProvider,
  type SocialVariant,
} from "./social-button-artwork";

export type { SocialProvider, SocialVariant };

export type SocialAction = "sign-in" | "sign-up" | "continue";

interface SocialButtonBaseProps extends Omit<
  ButtonProps,
  "children" | "count" | "countTone" | "iconOnly" | "shortcut" | "size" | "variant"
> {
  /** Whose account the person uses. It sets the mark, the colours and the words. */
  provider: SocialProvider;
  /**
   * Outline is the provider's light button on a light page, filled its strongest one; both turn with the theme where the provider has a pair. Neutral, a grey button with the real mark, exists for Google, GitHub and Dribbble.
   * @default "outline"
   */
  variant?: SocialVariant;
  /** @default "lg" */
  size?: "md" | "lg";
  /**
   * Which approved phrase the button says. Facebook says Log in or Continue; Microsoft always says Sign in with Microsoft.
   * @default "sign-in"
   */
  action?: SocialAction;
  /**
   * The mark alone, with the words as its accessible name. Not for Facebook and Microsoft, whose marks go with their words.
   * @default false
   */
  iconOnly?: boolean;
  /** The phrase in another language. Use the provider's own translation where it publishes one. */
  label?: string;
  /** Replaces the drawn mark, such as with the logo file Apple gives its developers. */
  mark?: ReactNode;
}

/** What each provider's rules allow, so a button that breaks them does not compile. */
type AllowedLook =
  | { provider: "google" | "github" | "dribbble" }
  | { provider: "apple" | "x"; variant?: "filled" | "outline" }
  | { provider: "facebook" | "microsoft"; variant?: "filled" | "outline"; iconOnly?: false };

export type SocialButtonProps = SocialButtonBaseProps & AllowedLook;

const verbs: Record<SocialAction, string> = {
  "sign-in": "Sign in with",
  "sign-up": "Sign up with",
  continue: "Continue with",
};

function phrase(provider: SocialProvider, action: SocialAction): string {
  const { name } = socialBrands[provider];
  // Facebook's button is Login or Continue, and Microsoft publishes one phrase.
  if (provider === "facebook")
    return action === "sign-in" ? `Log in with ${name}` : `Continue with ${name}`;
  if (provider === "microsoft") return `Sign in with ${name}`;
  return `${verbs[action]} ${name}`;
}

/** The look as custom properties. The foundation's theme switches pick the paint, at any depth of theme. */
function paintOf(look: SocialLook): Record<`--social-${string}`, string> {
  const { light, dark } = "fill" in look ? { light: look, dark: look } : look;
  const pick = (read: (paint: SocialPaint) => string) =>
    read(light) === read(dark)
      ? read(light)
      : `var(--merino-on-light, ${read(light)}) var(--merino-on-dark, ${read(dark)})`;
  return {
    "--social-fill": pick((paint) => paint.fill),
    "--social-text": pick((paint) => paint.text),
    "--social-edge": pick((paint) => paint.edge ?? "transparent"),
    "--social-mark": pick((paint) => paint.mark ?? paint.text),
  };
}

function Flat({ viewBox, paths }: FlatMark) {
  return (
    <svg viewBox={viewBox} fill="currentColor" fillRule="evenodd">
      {paths.map(({ d, fill }) => (
        <path key={d} d={d} fill={fill} />
      ))}
    </svg>
  );
}

function Gradient({ viewBox, letter, disc, gradient, place, glows }: GradientMark) {
  // The browser finds a mask by id across the page: with shared ids, a hidden button would take the
  // gradient of every other one with it.
  const id = useId();
  const blurred = { filter: `url(#${id}blur)` };
  return (
    <svg viewBox={viewBox} fill="none">
      <mask id={`${id}letter`} style={{ maskType: "alpha" }}>
        <path d={letter} fill="currentColor" />
      </mask>
      <clipPath id={`${id}disc`}>
        <path d={disc} />
      </clipPath>
      <filter
        id={`${id}blur`}
        x="0"
        y="0"
        width="45"
        height="40"
        filterUnits="userSpaceOnUse"
        colorInterpolationFilters="sRGB"
      >
        <feGaussianBlur stdDeviation="1" />
      </filter>
      <g mask={`url(#${id}letter)`}>
        <g {...blurred}>
          <g clipPath={`url(#${id}disc)`}>
            <foreignObject
              x="-2105.64"
              y="-2105.64"
              width="4211.29"
              height="4211.29"
              transform={place}
            >
              <div style={{ height: "100%", background: gradient }} />
            </foreignObject>
          </g>
        </g>
        {glows.map(({ turn, ...ellipse }) => (
          <g key={`${ellipse.cx}`} {...blurred}>
            <ellipse
              {...ellipse}
              transform={turn ? `rotate(${turn} ${ellipse.cx} ${ellipse.cy})` : undefined}
            />
          </g>
        ))}
      </g>
    </svg>
  );
}

// One height sets the type, the mark and the space around them, because the providers state them as
// shares of the button's height. Button's touch minimum is part of that height, or a finger-sized
// button would keep small type and an icon-only one would not be square.
const sizeClass = {
  md: "[--social-h:var(--merino-control-h-md)] pointer-coarse:[--social-h:max(var(--merino-control-h-md),var(--merino-hit-min))]",
  lg: "[--social-h:var(--merino-control-h-lg)] pointer-coarse:[--social-h:max(var(--merino-control-h-lg),var(--merino-hit-min))]",
};

export function SocialButton({
  provider,
  variant = "outline",
  size = "lg",
  action = "sign-in",
  iconOnly = false,
  label = phrase(provider, action),
  mark,
  className,
  style,
  ...props
}: SocialButtonProps) {
  const brand = socialBrands[provider];
  const look = brand.looks[variant] ?? brand.looks.outline;
  const markOnly = iconOnly && !brand.wordsRequired;
  return (
    <Button
      data-slot="social-button"
      data-provider={provider}
      data-variant={variant}
      size={size}
      iconOnly={markOnly}
      aria-label={markOnly ? label : undefined}
      style={{ fontFamily: brand.font, ...paintOf(look), ...style }}
      className={cn(
        "border border-(--social-edge) bg-(--social-fill) text-(--social-text) shadow-none",
        "hover:bg-[color-mix(in_oklab,var(--social-text)_8%,var(--social-fill))] active:bg-[color-mix(in_oklab,var(--social-text)_14%,var(--social-fill))]",
        // A disabled button fades as a whole: greying the parts would recolour the mark.
        "data-disabled:border-(--social-edge) data-disabled:bg-(--social-fill) data-disabled:text-(--social-text) data-disabled:opacity-45",
        "text-[length:calc(var(--social-h)*0.43)] leading-none [--merino-gap-inline:calc(var(--social-h)*0.24)]",
        sizeClass[size],
        markOnly
          ? "size-(--social-h)"
          : [
              "h-auto min-h-(--social-h) max-w-full min-w-35 px-[calc(var(--social-h)*0.55)] py-0.5 whitespace-normal pointer-coarse:min-h-(--social-h)",
              // In a narrow place the words first take most of the side padding, then a second line:
              // smaller type would break the share of the height that Apple sets.
              "*:data-[slot=button-label]:max-w-[calc(100%+var(--social-h)*0.7)] *:data-[slot=button-label]:shrink-0",
            ],
        className,
      )}
      {...props}
    >
      <span
        data-slot="social-button-mark"
        aria-hidden="true"
        className="inline-flex size-[calc(var(--social-h)*0.5)] shrink-0 items-center justify-center text-(--social-mark) *:size-full"
      >
        {mark ?? ("letter" in brand.mark ? <Gradient {...brand.mark} /> : <Flat {...brand.mark} />)}
      </span>
      {markOnly ? null : label}
    </Button>
  );
}
