import { Fragment, type ReactNode } from "react";

// A number is what the Unicode bidirectional algorithm holds together up to its last digit: a currency
// sign that touches the first one, and one sign or separator between two groups. What comes after is
// left out, because its side can depend on the text before: Arabic marks turn "12€" into "€12". A minus
// in front is left out too, since plain text on a right-to-left page draws "-12" as "12-". One case
// differs from text: after an Arabic word it turns "10-12" and "€12" round, and here they keep their order.
const signs = "#$%\\u00b0\\u00b1\\u066a\\u2030-\\u2034\\p{Sc}";
const separators = "+\\-\\u2212,./:\\u00a0\\u202f\\u2044";
const numbers = new RegExp(`([${signs}]*[0-9]+(?:(?:[${separators}]|[${signs}]+)[0-9]+)*)`, "u");

export interface FigureTextProps {
  /** The formatted figure, such as "EUR 48,200". */
  text: string;
  /** Draws one digit, "0" to "9", as a box as wide as that digit. */
  digit: (digit: string) => ReactNode;
}

/**
 * A figure whose digits are boxes, such as rolling ones, in the order the same text would have.
 *
 * A browser orders boxes by the direction of the page, not as digits, so on a right-to-left page a
 * row of them reads backwards. One direction for the whole row does not fix that: Hebrew writes the
 * shekel sign to the left of its amount, and text turns "12 €" into "€ 12" on a Hebrew page. So each
 * number is laid out as invisible text, which the browser puts where it belongs, and its digits' boxes
 * lie over it from left to right.
 *
 * Those boxes hang from an empty box in front of the text. Anywhere else it would part the number from
 * the letters after it, as in "93k". The second empty box inside it (`after:inline-block`) gives it a
 * line, and with that the text's height and baseline. A zero-width space would do the same, but shows as
 * stray letters on a page whose stylesheet is not read as UTF-8. A line can break beside a box, so the
 * row around this needs `white-space: nowrap` or `pre`; a row that wraps at its spaces sets
 * `white-space: normal` on `[data-part="space"]`.
 *
 * `direction` moves no text here. It decides which piece of a number that text ordering split in two the
 * boxes are placed from: Firefox takes the first piece, the empty box, on a left-to-right page, and
 * between Hebrew marks that box stands to the right of its number.
 *
 * Digits are keyed from the right of their number and numbers from the right of the figure, so a new
 * leading digit leaves the others mounted.
 */
export function FigureText({ text, digit }: FigureTextProps) {
  // Splitting on a capturing group leaves the numbers at the odd places.
  const parts = text.split(numbers);
  return parts.map((part, at) => {
    const key = parts.length - at;
    if (at % 2 === 0)
      return part.split(/( +)/).map((piece, place) =>
        piece ? (
          <span key={`${key}-${place}`} data-part={piece.startsWith(" ") ? "space" : "text"}>
            {piece}
          </span>
        ) : null,
      );
    const characters = [...part];
    return (
      <span
        key={key}
        data-part="number"
        data-number={part}
        className="relative [direction:rtl] after:invisible after:content-[attr(data-number)] after:[font-kerning:none] after:[font-variant-ligatures:none]"
      >
        <span className="inline-block w-0 after:inline-block">
          <span dir="ltr" className="absolute left-0 flex w-max">
            {characters.map((character, index) => {
              const place = characters.length - index;
              return /[0-9]/.test(character) ? (
                <Fragment key={place}>{digit(character)}</Fragment>
              ) : (
                <span key={place}>{character}</span>
              );
            })}
          </span>
        </span>
      </span>
    );
  });
}
