import { isValidElement, type CSSProperties, type Ref } from "react";
import { Button as BaseButton } from "@base-ui/react/button";
import { ariaKeyShortcuts, cn, type ControlSize } from "@merino-ui/core";
import { Kbd } from "../kbd/kbd";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "destructive" | "soft" | "link";

export interface ButtonProps extends Omit<BaseButton.Props, "className" | "style" | "ref"> {
  /** Visual weight. Primary is the one main action of a view. */
  variant?: ButtonVariant;
  size?: ControlSize;
  /** Square control for an icon; it then needs an aria-label. */
  iconOnly?: boolean;
  /** A tabular pill after the label. It is read as part of the name, such as "Inbox 12". */
  count?: number;
  /** Danger marks a count that needs attention now. Neutral by default and on a disabled button. */
  countTone?: "neutral" | "danger";
  /**
   * A key hint in mono type, such as "Mod K": ⌘K on a Mac and Ctrl K elsewhere. It sets
   * aria-keyshortcuts but binds no key; the caller owns the handler.
   */
  shortcut?: string;
  /** Shows progress and ignores presses while the label stays readable by assistive technology. */
  loading?: boolean;
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLElement>;
}

const variantClass: Record<ButtonVariant, string> = {
  primary:
    "bg-(--merino-button-primary-bg) text-accent-fg shadow-(--merino-button-primary-shadow) hover:bg-accent-hover active:bg-accent-active",
  secondary:
    "bg-(--merino-button-secondary-bg) text-fg border-(--merino-button-secondary-border) shadow-(--merino-button-shadow) hover:bg-[color-mix(in_oklab,var(--merino-button-secondary-bg),var(--merino-fg)_4%)] active:bg-[color-mix(in_oklab,var(--merino-button-secondary-bg),var(--merino-fg)_8%)]",
  ghost: "bg-transparent text-fg hover:bg-fill-hover active:bg-fill-hover",
  destructive:
    "bg-danger text-danger-fg shadow-(--merino-button-destructive-shadow) hover:bg-danger/90 active:bg-danger/80",
  soft: "bg-(--merino-button-soft-bg) text-fg hover:bg-[color-mix(in_oklab,var(--merino-button-soft-bg),var(--merino-fg)_5%)] active:bg-[color-mix(in_oklab,var(--merino-button-soft-bg),var(--merino-fg)_8%)]",
  link: "bg-transparent text-accent-text underline decoration-accent-border underline-offset-4 hover:decoration-current data-disabled:bg-transparent data-disabled:decoration-current",
};

const sizeClass: Record<ControlSize, { box: string; icon: string }> = {
  sm: {
    box: "h-(--merino-control-h-sm) px-(--merino-control-px-sm) text-ui-sm",
    icon: "size-(--merino-control-h-sm)",
  },
  md: {
    box: "h-(--merino-control-h-md) px-(--merino-control-px-md) text-ui-base",
    icon: "size-(--merino-control-h-md)",
  },
  lg: {
    box: "h-(--merino-control-h-lg) px-(--merino-control-px-lg) text-ui-base",
    icon: "size-(--merino-control-h-lg)",
  },
};

// On a filled button a red pill would sink into the fill, so danger inverts to white with red digits.
const dangerCountClass: Record<ButtonVariant, string> = {
  primary: "bg-danger-fg text-danger",
  secondary: "bg-danger text-danger-fg",
  ghost: "bg-danger text-danger-fg",
  destructive: "bg-danger-fg text-danger",
  soft: "bg-danger text-danger-fg",
  link: "bg-danger text-danger-fg",
};

const digitRows = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

/**
 * The count's digits roll with the number-tick recipe's strip; the real text stays for assistive technology.
 * Every row lies in one place and moves itself down from there, so at rest the strip's shift
 * cancels out. Rows stacked by layout each round to a whole pixel, and a digit could miss its line.
 */
function CountDigits({ value }: { value: number }) {
  const text = new Intl.NumberFormat("en-US").format(value);
  const chars = [...text];
  return (
    <>
      <span className="sr-only">{text}</span>
      {/* The link look's underline would paint through flex items but stops at inline blocks, so every
          character is an inline block and this box must not become a flex container. A right-to-left
          page would lay those blocks out in reverse, so the box sets its own direction. */}
      <span aria-hidden="true" dir="ltr" className="leading-none whitespace-nowrap">
        {chars.map((char, index) => {
          // Keyed from the right so a new leading digit leaves the others mounted and rolling.
          const key = chars.length - index;
          return /\d/.test(char) ? (
            <span key={key} className="inline-block h-[1em] overflow-hidden align-top">
              <span
                className="grid transition-transform duration-(--merino-dur-slow) ease-(--merino-ease-standard) motion-reduce:transition-none in-data-[motion=reduced]:transition-none"
                style={{ transform: `translateY(${Number(char) * -1}em)` }}
              >
                {digitRows.map((digit) => (
                  <span
                    key={digit}
                    className="h-[1em] [grid-area:1/1]"
                    style={{ transform: `translateY(${digit}em)` }}
                  >
                    {digit}
                  </span>
                ))}
              </span>
            </span>
          ) : (
            <span key={key} className="inline-block align-top">
              {char}
            </span>
          );
        })}
      </span>
    </>
  );
}

export function Button({
  variant = "secondary",
  size = "md",
  iconOnly = false,
  loading = false,
  count,
  countTone = "neutral",
  shortcut,
  disabled,
  className,
  onClick,
  render,
  nativeButton,
  children,
  ref,
  ...props
}: ButtonProps) {
  const isElementRender =
    isValidElement(render) && typeof render.type === "string" && render.type !== "button";
  const isLink =
    isValidElement(render) &&
    (render.type === "a" || typeof (render.props as { href?: unknown }).href === "string");
  return (
    <BaseButton
      ref={ref}
      data-slot="button"
      data-variant={variant}
      data-size={size}
      data-state={loading ? "loading" : "idle"}
      aria-busy={loading || undefined}
      aria-keyshortcuts={shortcut ? ariaKeyShortcuts(shortcut) : undefined}
      // Set only while loading: an explicit undefined would replace the aria-disabled Base UI
      // gives a disabled button that stays focusable or renders another element.
      {...(loading ? { "aria-disabled": true } : null)}
      disabled={disabled}
      render={render}
      // A link or other non-button element must not be treated as a native button.
      nativeButton={nativeButton ?? !(isElementRender || isLink)}
      // Base UI gives a non-native button role="button"; a link keeps its link role. The key is
      // set only for links, because an explicit undefined would also strip role="button" elsewhere.
      {...(isLink ? { role: undefined } : null)}
      // Loading keeps focus and the layout; it only drops the press.
      onClick={loading ? (event) => event.preventDefault() : onClick}
      className={cn(
        // The edge is unseen until a system asks for more contrast or forces its own colours.
        "relative inline-flex shrink-0 cursor-pointer items-center justify-center gap-(--merino-gap-inline) rounded-button border border-(--merino-control-edge) font-medium whitespace-nowrap select-none",
        "transition-[background-color,box-shadow,translate,scale] duration-(--merino-dur-fast) ease-(--merino-ease-standard)",
        "not-data-disabled:active:translate-y-(--merino-press-y) not-data-disabled:active:scale-(--merino-button-press-scale) not-data-disabled:active:duration-(--merino-button-press-in) not-data-disabled:active:ease-(--merino-button-press-ease)",
        "pointer-coarse:min-h-(--merino-hit-min)",
        "data-disabled:cursor-not-allowed data-disabled:border-(--merino-control-edge) data-disabled:bg-fill data-disabled:text-fg-disabled data-disabled:shadow-none",
        "data-[state=loading]:cursor-progress",
        variantClass[variant],
        iconOnly ? sizeClass[size].icon : sizeClass[size].box,
        (iconOnly || variant === "link") && "px-0",
        className,
      )}
      {...props}
    >
      <span
        data-slot="button-label"
        className={cn(
          "inline-flex items-center justify-center gap-(--merino-gap-inline) transition-opacity duration-(--merino-dur-fast) ease-(--merino-ease-standard)",
          loading && "opacity-0",
        )}
      >
        {children}
        {/* A space keeps the name "Inbox 12" for assistive technology; a flex container draws none. */}
        {count !== undefined ? " " : null}
        {count !== undefined ? (
          <span
            data-slot="button-count"
            data-count-tone={countTone}
            className={cn(
              // The height is set here because the rolling digits would otherwise decide it.
              "inline-flex h-5 min-w-5 items-center justify-center rounded-round px-1.5 text-ui-xs leading-none tabular-nums",
              countTone === "danger"
                ? [
                    dangerCountClass[variant],
                    "in-[[data-slot=button][data-disabled]]:bg-fg/10 in-[[data-slot=button][data-disabled]]:text-inherit",
                  ]
                : "bg-fg/10",
            )}
          >
            <CountDigits value={count} />
          </span>
        ) : null}
        {shortcut && !iconOnly ? (
          <Kbd
            data-slot="button-shortcut"
            aria-hidden="true"
            variant="plain"
            keys={shortcut}
            className="ms-1"
          />
        ) : null}
      </span>
      {loading ? (
        <svg
          data-slot="button-spinner"
          aria-hidden="true"
          viewBox="0 0 16 16"
          fill="none"
          className="absolute size-4 animate-spin [animation-duration:calc(var(--merino-dur-slow)*5)] motion-reduce:animate-none in-data-[motion=reduced]:animate-none"
        >
          <circle cx="8" cy="8" r="6" stroke="currentColor" strokeOpacity="0.25" strokeWidth="2" />
          <path
            d="M14 8a6 6 0 0 0-6-6"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      ) : null}
    </BaseButton>
  );
}
