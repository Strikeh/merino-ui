import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { FigureText } from "../src/index.js";

const figure = (text: string) => (
  <FigureText text={text} digit={(digit) => <b data-digit={digit}>{digit}</b>} />
);
const numbersOf = (text: string) =>
  [...render(figure(text)).container.querySelectorAll("[data-number]")].map((number) =>
    number.getAttribute("data-number"),
  );

// Intent: on a right-to-left page a figure reads in the order its text would. The browser places each
// number, so a number has to hold what plain text keeps with its digits and nothing else. jsdom has no
// layout: apps/playground/e2e/rolling-digits.spec.ts reads the drawn order in a browser.
describe("FigureText", () => {
  it.each([
    ["EUR 48,200", ["48,200"]],
    ["€93k", ["€93"]],
    ["2.1%", ["2.1"]],
    ["-12%", ["12"]],
    ["1 h 42 min", ["1", "42"]],
    ["12 - 40", ["12", "40"]],
    ["$5–$10", ["$5", "$10"]],
    // German: the sign stands apart from the amount, so text puts it on the other side.
    ["48.200,00\u00a0€", ["48.200,00"]],
    // Hebrew: marks that show nothing set the shekel sign apart.
    ["\u200f48,200.00\u00a0\u200f₪", ["48,200.00"]],
    // French groups with a narrow space, which is still one number.
    ["48\u202f200", ["48\u202f200"]],
    // Text already orders the digits other scripts write, and they do not roll.
    ["\u0661\u0662", []],
    ["No data", []],
  ])("lays out the numbers of %j as text", (text, numbers) => {
    expect(numbersOf(text)).toEqual(numbers);
  });

  it("draws every digit through the caller and the other characters itself, from the left", () => {
    const { container } = render(figure("EUR 1,204"));
    const digits = [...container.querySelectorAll("[data-digit]")];
    expect(digits.map((digit) => digit.getAttribute("data-digit"))).toEqual(["1", "2", "0", "4"]);
    expect(digits[0]?.closest("[dir]")?.getAttribute("dir")).toBe("ltr");
    // The invisible number is no text of the document, so nothing finds or copies it twice.
    expect(container.textContent).toBe("EUR 1,204");
  });

  it("keeps the digits a figure had when it gains one in front", () => {
    const { container, rerender } = render(figure("EUR 999"));
    const before = [...container.querySelectorAll("[data-digit]")];
    rerender(figure("EUR 1,000"));
    const after = [...container.querySelectorAll("[data-digit]")];
    expect(after).toHaveLength(4);
    expect(after.slice(1).map((digit, at) => digit === before[at])).toEqual([true, true, true]);
  });
});
