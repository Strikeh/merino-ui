import type { ComponentProps, CSSProperties } from "react";

export interface NumberTickProps extends Omit<ComponentProps<"span">, "children"> {
  /** The number to show. */
  value: number;
  /** Locale for grouping and separators. Defaults to en-US. */
  locale?: string;
}

const digits = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

/** A number whose digits roll. Needs number-tick.css; it renders the same text without it. */
export function NumberTick({ value, locale = "en-US", className, ...props }: NumberTickProps) {
  const text = new Intl.NumberFormat(locale).format(value);
  const chars = [...text];
  return (
    <span data-merino-tick className={className} {...props}>
      <span className="sr-only">{text}</span>
      {/* The digits are boxes, not text, so a right-to-left page would lay them out in reverse. The
          wrapper keeps the page's direction, which its className's logical spacing follows. */}
      <span data-part="row" dir="ltr" aria-hidden="true">
        {chars.map((char, index) => {
          // Keyed from the right so a new leading digit leaves the others mounted and rolling.
          const key = chars.length - index;
          return /\d/.test(char) ? (
            <span key={key} data-part="digit">
              <span data-part="strip" style={{ "--merino-digit": Number(char) } as CSSProperties}>
                {digits.map((digit) => (
                  <span key={digit} style={{ "--merino-digit": digit } as CSSProperties}>
                    {digit}
                  </span>
                ))}
              </span>
            </span>
          ) : (
            <span key={key}>{char}</span>
          );
        })}
      </span>
    </span>
  );
}
