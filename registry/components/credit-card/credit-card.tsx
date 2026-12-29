"use client";

import { useId, type CSSProperties, type ReactNode, type Ref } from "react";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cn } from "@merino-ui/core";

export type CreditCardVariant = "brand" | "soft" | "dark" | "light" | "gradient" | "glass";
export type CreditCardBand = "none" | "bottom" | "side";
export type CreditCardMark = "orbit" | "petals" | "hills" | "none";
export type CreditCardHue =
  "azure" | "glacier" | "cobalt" | "iris" | "heather" | "rose" | "ember" | "meadow" | "jade";

/** Every word the card adds for screen readers, for translation. */
export interface CreditCardLabels {
  /** Names the card when there is no company. */
  card: string;
  number: string;
  /** Read in place of `number` when only the last digits show. */
  numberEndingIn: string;
  holder: string;
  expires: string;
  contactless: string;
}

export interface CreditCardProps extends Omit<
  useRender.ComponentProps<"div">,
  "className" | "style" | "ref" | "children"
> {
  /** The face: brand, soft and gradient take the accent, glass lets what lies behind it through. Defaults to brand. */
  variant?: CreditCardVariant;
  /** A second tone over the lower part or the end side. Defaults to none. */
  band?: CreditCardBand;
  /** A colour from the accent presets for this card alone. By default it takes the page's accent. */
  hue?: CreditCardHue;
  /** Width in px. The height follows, and a narrower column shrinks the card. A w-* class wins. Defaults to 340. */
  width?: number;
  /** Who issued the card: a name, or a logo. */
  company?: ReactNode;
  /**
   * The card number. Four digits or fewer are its last ones, and the rest shows as dots. A • stands for
   * a digit you do not have.
   */
  number?: string;
  /** Shows dots for all but the last four digits, and keeps the others out of the page. */
  masked?: boolean;
  /** The name on the card. */
  holder?: string;
  /** The expiry date as printed, such as 08/29. */
  expires?: string;
  /** Shows the contactless waves. Defaults to true. */
  contactless?: boolean;
  /** A drawn stand-in for the network's logo. It belongs to no real network. Defaults to orbit. */
  mark?: CreditCardMark;
  /** The network's own logo, which takes the mark's place. Give it a text alternative. */
  network?: ReactNode;
  labels?: Partial<CreditCardLabels>;
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLElement>;
}

export const defaultCreditCardLabels: CreditCardLabels = {
  card: "Payment card",
  number: "Card number",
  numberEndingIn: "Card number ending in",
  holder: "Card holder",
  expires: "Expires",
  contactless: "Contactless",
};

const HIDDEN = "•";

/** The number as groups of digits and dots, spaced as the caller wrote it or else as cards print it. */
function groupsOf(number: string, masked: boolean): string[] {
  const typed = number.replace(/[*xX●]/g, HIDDEN).match(/[\d•]+/g) ?? [];
  const all = typed.join("");
  if (all === "") return [];
  const whole = all.length > 4 ? all : all.padStart(16, HIDDEN);
  const printed = masked ? whole.slice(0, -4).replace(/\d/g, HIDDEN) + whole.slice(-4) : whole;
  const sizes =
    whole === all && typed.length > 1
      ? typed.map((group) => group.length)
      : whole.length === 15
        ? [4, 6, 5]
        : Array<number>(Math.ceil(whole.length / 4)).fill(4);
  let at = 0;
  return sizes.map((size) => printed.slice(at, (at += size)));
}

/** Digits apart, so a screen reader says each one instead of one amount in the billions. */
function spoken(groups: string[], labels: CreditCardLabels): string {
  const all = groups.join("");
  const last = /^•+(\d+)$/.exec(all)?.[1];
  if (last) return `${labels.numberEndingIn} ${[...last].join(" ")}`;
  const digits = groups.map((group) => [...group.replaceAll(HIDDEN, "")].join(" "));
  return [labels.number, digits.filter(Boolean).join(", ")].filter(Boolean).join(" ");
}

/** Hidden zeros hold the dots' place, so the row keeps its width when the number shows or hides. */
function Digits({ group }: { group: string }) {
  return group.match(/•+|\d+/g)?.map((run, index) =>
    run.startsWith(HIDDEN) ? (
      <span
        key={index}
        data-zeros={"0".repeat(run.length)}
        className="relative inline-block before:invisible before:content-[attr(data-zeros)]"
      >
        <svg
          viewBox={`0 0 ${run.length * 10} 10`}
          className="absolute start-0 top-0 size-full"
          fill="currentColor"
        >
          {[...run].map((_, dot) => (
            <circle key={dot} cx={dot * 10 + 5} cy="5" r="2.5" />
          ))}
        </svg>
      </span>
    ) : (
      <span key={index}>{run}</span>
    ),
  );
}

/** The row's width in em with room to spare, from the widest digits a font is likely to have. */
const emsOf = (groups: string[]): number =>
  Number((groups.join("").length * 0.65 + (groups.length - 1) * 0.55).toFixed(2));

const markDrawing: Record<Exclude<CreditCardMark, "none">, ReactNode> = {
  orbit: (
    <>
      <circle
        cx="15"
        cy="17"
        r="10"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        opacity="0.6"
      />
      <circle cx="23" cy="9" r="5" />
    </>
  ),
  petals: (
    <>
      <path d="M15 15V9a6 6 0 1 0-6 6zM17 17v6a6 6 0 1 0 6-6z" />
      <path d="M17 15h6a6 6 0 1 0-6-6zM15 17H9a6 6 0 1 0 6 6z" opacity="0.6" />
    </>
  ),
  hills: (
    <>
      <path d="M12 26 20.3 8.7a3 3 0 0 1 5.4 0L31 20a4.2 4.2 0 0 1-3.8 6z" opacity="0.6" />
      <path d="M4.6 26a3 3 0 0 1-2.7-4.3l4.4-9a3 3 0 0 1 5.4 0l4.4 9a3 3 0 0 1-2.7 4.3z" />
    </>
  ),
};

// The face is a flat colour and its light a layer of its own, so a caller's bg-* utility recolours the card.
const variantClass: Record<CreditCardVariant, string> = {
  brand: cn(
    "bg-(--merino-accent-700) text-(--merino-neutral-0)",
    "[--credit-card-band:var(--merino-accent-950)] [--credit-card-band-fg:var(--merino-neutral-0)]",
    "[--credit-card-glow:color-mix(in_oklab,var(--merino-accent-400)_40%,transparent)] [--credit-card-shade:color-mix(in_oklab,var(--merino-accent-950)_60%,transparent)]",
  ),
  soft: cn(
    "bg-(--merino-accent-100) text-(--merino-accent-900)",
    "[--credit-card-band:var(--merino-accent-800)] [--credit-card-band-fg:var(--merino-neutral-0)] [--credit-card-band-edge:color-mix(in_oklab,var(--credit-card-band-fg)_12%,transparent)]",
    "[--credit-card-glow:var(--merino-neutral-0)] [--credit-card-shade:color-mix(in_oklab,var(--merino-accent-300)_45%,transparent)]",
  ),
  dark: cn(
    "bg-(--merino-neutral-950) text-(--merino-neutral-50)",
    "[--credit-card-band:var(--merino-neutral-800)] [--credit-card-band-fg:var(--merino-neutral-50)]",
    "[--credit-card-glow:color-mix(in_oklab,var(--merino-neutral-600)_60%,transparent)] [--credit-card-shade:var(--merino-neutral-1000)]",
  ),
  light: cn(
    "bg-(--merino-neutral-50) text-(--merino-neutral-950)",
    "[--credit-card-band:var(--merino-neutral-950)] [--credit-card-band-fg:var(--merino-neutral-50)] [--credit-card-band-edge:color-mix(in_oklab,var(--credit-card-band-fg)_12%,transparent)]",
    "[--credit-card-glow:var(--merino-neutral-0)] [--credit-card-shade:var(--merino-neutral-200)]",
  ),
  gradient: cn(
    "bg-(--merino-neutral-0) text-(--merino-neutral-950)",
    "[--credit-card-band:var(--merino-neutral-950)] [--credit-card-band-fg:var(--merino-neutral-50)] [--credit-card-band-edge:color-mix(in_oklab,var(--credit-card-band-fg)_12%,transparent)]",
  ),
  // The picture behind loses most of its contrast before the tint, so words stay readable on any picture.
  glass: cn(
    "bg-(--credit-card-tint) text-fg [backdrop-filter:blur(26px)_contrast(0.42)_saturate(2.4)]",
    "[--credit-card-tint:var(--merino-surface)] supports-[backdrop-filter:blur(1px)]:[--credit-card-tint:color-mix(in_oklab,var(--merino-surface)_58%,transparent)]",
    "contrast-more:[--credit-card-tint:var(--merino-surface)]! [@media(prefers-reduced-transparency:reduce)]:[--credit-card-tint:var(--merino-surface)]!",
    "[--credit-card-band:color-mix(in_oklab,var(--merino-fg)_9%,transparent)] [--credit-card-band-fg:var(--merino-fg)]",
    "[--credit-card-glow:light-dark(color-mix(in_oklab,var(--merino-neutral-0)_55%,transparent),color-mix(in_oklab,var(--merino-neutral-0)_18%,transparent))] [--credit-card-shade:light-dark(color-mix(in_oklab,var(--merino-neutral-0)_35%,transparent),transparent)]",
  ),
};

const light =
  "bg-[radial-gradient(110%_120%_at_100%_0%,var(--credit-card-glow),transparent_70%),radial-gradient(110%_120%_at_0%_100%,var(--credit-card-shade),transparent_70%)]";
const pools =
  "bg-[radial-gradient(70%_90%_at_0%_0%,var(--merino-danger-200),transparent_75%),radial-gradient(60%_80%_at_55%_0%,var(--merino-warning-100),transparent_80%),radial-gradient(75%_95%_at_100%_15%,var(--merino-accent-200),transparent_75%),radial-gradient(80%_100%_at_10%_100%,var(--merino-info-200),transparent_75%),radial-gradient(70%_80%_at_85%_100%,var(--merino-success-100),transparent_80%)]";

/** A payment card: company, contactless waves, number, holder, expiry date and the network's mark. */
export function CreditCard({
  variant = "brand",
  band = "none",
  hue,
  width = 340,
  company,
  number,
  masked = false,
  holder,
  expires,
  contactless = true,
  mark = "orbit",
  network,
  labels: labelsProp,
  className,
  style,
  render,
  ref,
  ...props
}: CreditCardProps) {
  const labels = { ...defaultCreditCardLabels, ...labelsProp };
  const companyId = useId();
  const groups = number === undefined ? [] : groupsOf(number, masked);
  const hooks = {
    // Re-points the accent tokens for this card alone.
    ...(hue ? { "data-accent": hue } : null),
    "data-slot": "credit-card",
    "data-variant": variant,
    "data-band": band,
    "data-masked": masked ? "true" : "false",
  } as Record<`data-${string}`, string>;
  // A card drawn as a link or a button keeps that role, and takes its name from what it says.
  const naming = render
    ? null
    : company
      ? { role: "group", "aria-labelledby": companyId }
      : { role: "group", "aria-label": labels.card };
  const side = band === "side";
  const onBand = "text-(--credit-card-band-fg)";
  const endCell = side ? cn("justify-self-center", onBand) : "justify-self-end";
  return useRender({
    defaultTagName: "div",
    render,
    ref,
    props: mergeProps<"div">(
      {
        ...hooks,
        ...naming,
        style: { "--credit-card-width": `${width}px`, ...style } as CSSProperties,
        className: cn(
          // A track of at most the width, and not the width itself, lets a grid or flex parent narrower
          // than the card shrink it, where a px width would push that parent wider than a phone.
          "relative isolate grid aspect-[85.6/53.98] h-fit w-fit max-w-full grid-cols-[minmax(0,var(--credit-card-width))] text-start shadow-ui-md",
          // The foundation's radius, until a small card would turn into a pill.
          "rounded-[min(var(--merino-radius-overlay),5.5%)_/_min(var(--merino-radius-overlay),8.72%)]",
          // Forced colours drop the face; an outline stays and shows where the card ends.
          "outline outline-transparent -outline-offset-1",
          variantClass[variant],
          className,
        ),
        children: (
          <span className="@container absolute inset-0 rounded-[inherit]">
            <span
              aria-hidden="true"
              data-slot="credit-card-light"
              className={cn(
                "absolute inset-0 rounded-[inherit]",
                variant === "gradient" ? pools : light,
              )}
            />
            {band === "none" ? null : (
              <span
                aria-hidden="true"
                data-slot="credit-card-band"
                // The half pixel outwards covers the face's own colour, which would edge the round corners.
                // It goes to the outer side alone: along the others the band would stand out past the card.
                className={cn(
                  "absolute end-0 bottom-0 bg-(--credit-card-band) [--credit-card-round:min(var(--merino-radius-overlay),5.5cqi)]",
                  side
                    ? "top-0 w-[23cqi] rounded-e-(--credit-card-round) shadow-[0.5px_0_var(--credit-card-band),-0.5px_0_var(--credit-card-band),inset_0_0_0_1px_var(--credit-card-band-edge,transparent)]"
                    : "start-0 h-[21cqi] rounded-b-(--credit-card-round) shadow-[0_0.5px_var(--credit-card-band),inset_0_0_0_1px_var(--credit-card-band-edge,transparent)]",
                )}
              />
            )}
            {contactless ? (
              <span
                aria-hidden="true"
                data-slot="credit-card-ripples"
                className="absolute inset-0 overflow-hidden rounded-[inherit]"
              >
                <svg
                  viewBox="0 0 140 140"
                  fill="none"
                  stroke="currentColor"
                  className={cn(
                    "absolute -top-[60.5cqi] size-[140cqi]",
                    side ? "-end-[58.5cqi]" : "-end-[60cqi]",
                  )}
                >
                  <circle cx="70" cy="70" r="15" strokeWidth="3" opacity="0.08" />
                  <circle cx="70" cy="70" r="26" strokeWidth="4" opacity="0.065" />
                  <circle cx="70" cy="70" r="39" strokeWidth="5" opacity="0.05" />
                  <circle cx="70" cy="70" r="54" strokeWidth="6" opacity="0.035" />
                </svg>
              </span>
            ) : null}
            <span
              className={cn(
                "absolute inset-0 grid grid-rows-[1fr_auto_21cqi] ps-[6.5cqi]",
                side
                  ? "grid-cols-[minmax(0,1fr)_23cqi]"
                  : "grid-cols-[minmax(0,1fr)_auto] pe-[6.5cqi]",
              )}
            >
              <span className="me-[4cqi] mt-[5.7cqi] flex h-[7cqi] text-[5cqi] leading-[7cqi] font-(--merino-weight-title) [&_:is(svg,img)]:h-full [&_:is(svg,img)]:w-auto">
                <span
                  id={companyId}
                  dir="auto"
                  data-slot="credit-card-company"
                  className="truncate"
                >
                  {company}
                </span>
              </span>
              <span className={cn("mt-[5.7cqi] size-[7cqi]", endCell)}>
                {contactless ? (
                  <svg
                    role="img"
                    aria-label={labels.contactless}
                    data-slot="credit-card-contactless"
                    viewBox="0 0 24 24"
                    className="block size-full"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  >
                    <path d="M6 9.3a5 5 0 0 1 0 5.4M11 6.5a10 10 0 0 1 0 11M16 3.7a15 15 0 0 1 0 16.6" />
                  </svg>
                ) : null}
              </span>
              <span
                className={cn(
                  "col-start-1 mb-[4.5cqi] h-[8cqi] leading-[8cqi]",
                  !side && "col-span-2",
                )}
              >
                {groups.length > 0 ? (
                  <span
                    role="img"
                    aria-label={spoken(groups, labels)}
                    dir="ltr"
                    data-slot="credit-card-number"
                    className="inline-flex gap-[0.55em] font-(--merino-weight-medium) whitespace-nowrap tabular-nums"
                    style={{ fontSize: `min(6.2cqi, ${side ? 66 : 87}cqi / ${emsOf(groups)})` }}
                  >
                    {groups.map((group, index) => (
                      <span key={index}>
                        <Digits group={group} />
                      </span>
                    ))}
                  </span>
                ) : null}
              </span>
              <span
                className={cn(
                  "col-start-1 me-[4cqi] flex min-w-0 flex-col justify-center text-[4cqi] leading-[1.35]",
                  !side && band === "bottom" && onBand,
                )}
              >
                {holder ? (
                  <span
                    data-slot="credit-card-holder"
                    className="flex font-(--merino-weight-medium)"
                  >
                    <span className="sr-only">{`${labels.holder} `}</span>
                    <span dir="auto" className="truncate">
                      {holder}
                    </span>
                  </span>
                ) : null}
                {expires ? (
                  <span data-slot="credit-card-expires" className="flex tabular-nums">
                    <span className="sr-only">{`${labels.expires} `}</span>
                    <span dir="ltr">{expires}</span>
                  </span>
                ) : null}
              </span>
              <span
                data-slot="credit-card-network"
                className={cn(
                  "flex h-[10.5cqi] max-w-[20cqi] items-center self-center [&>:is(svg,img)]:h-full [&>:is(svg,img)]:w-auto",
                  endCell,
                  band === "bottom" && onBand,
                )}
              >
                {network ??
                  (mark === "none" ? null : (
                    <svg aria-hidden="true" viewBox="0 0 32 32" fill="currentColor">
                      {markDrawing[mark]}
                    </svg>
                  ))}
              </span>
            </span>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-[inherit] shadow-[inset_0_0_0_1px_color-mix(in_oklab,currentColor_10%,transparent)]"
            />
          </span>
        ),
      },
      props,
    ),
  });
}
