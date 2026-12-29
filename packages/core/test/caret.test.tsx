import { fireEvent, render, screen } from "@testing-library/react";
import type { KeyboardEvent } from "react";
import { describe, expect, it, vi } from "vitest";
import { moveCaretToEdge } from "../src/index.js";

const baseUI = vi.fn();
const around = vi.fn();

/** An input 100 px wide that holds 500 px of text, with the caret after the third letter. */
function field(props: { dir?: string; readOnly?: boolean; app?: "prevents Base UI" } = {}) {
  baseUI.mockClear();
  around.mockClear();
  const { app, ...attributes } = props;
  render(
    <div role="menu" tabIndex={-1} onKeyDown={around}>
      <input
        {...attributes}
        defaultValue="abcdefgh"
        onKeyDown={(event: KeyboardEvent<HTMLInputElement>) => {
          let prevented = app !== undefined;
          moveCaretToEdge(
            Object.assign(event, {
              baseUIHandlerPrevented: prevented,
              preventBaseUIHandler: () => (prevented = true),
            }),
          );
          if (!prevented) baseUI();
        }}
      />
    </div>,
  );
  const input = screen.getByRole<HTMLInputElement>("textbox");
  Object.defineProperties(input, { scrollWidth: { value: 500 }, clientWidth: { value: 100 } });
  input.setSelectionRange(3, 3);
  return input;
}

/** False when the key was taken from the browser. */
const press = (input: HTMLInputElement, key: string, held = {}) =>
  fireEvent.keyDown(input, { key, ...held });
const caret = (input: HTMLInputElement) => [input.selectionStart, input.selectionEnd];

describe("moveCaretToEdge", () => {
  // Intent: scrollLeft counts down from 0 in a right-to-left field, so the end of the text lies at a
  // negative distance there.
  it.each([
    { dir: "rtl", end: -400 },
    { dir: "ltr", end: 400 },
  ])("shows the end and the start of the text in a $dir field", ({ dir, end }) => {
    const input = field({ dir });
    expect(press(input, "End")).toBe(false);
    expect([caret(input), input.scrollLeft]).toEqual([[8, 8], end]);
    expect(press(input, "Home")).toBe(false);
    expect([caret(input), input.scrollLeft]).toEqual([[0, 0], 0]);
    expect(baseUI).not.toHaveBeenCalled();
  });

  // Intent: a menu that holds the field moves its highlight with Home and End.
  it("keeps the two keys from what is around the field, and no other key", () => {
    const input = field();
    press(input, "End");
    press(input, "Home");
    expect(around).not.toHaveBeenCalled();
    press(input, "ArrowLeft");
    expect(around).toHaveBeenCalledOnce();
  });

  // Intent: Shift with End selects up to the end, which only the browser does.
  it.each([
    ["Shift and End", "End", { shiftKey: true }],
    ["Control and Home", "Home", { ctrlKey: true }],
    ["Alt and Home", "Home", { altKey: true }],
    ["Command and End", "End", { metaKey: true }],
    ["another key", "ArrowLeft", {}],
  ])("leaves %s to Base UI and the browser", (_name, key, held) => {
    const input = field({ dir: "rtl" });
    expect(press(input, key, held)).toBe(true);
    expect(caret(input)).toEqual([3, 3]);
    expect(baseUI).toHaveBeenCalledOnce();
  });

  it("leaves a read-only field to Base UI and the browser", () => {
    const input = field({ dir: "rtl", readOnly: true });
    expect(press(input, "End")).toBe(true);
    expect(caret(input)).toEqual([3, 3]);
    expect(baseUI).toHaveBeenCalledOnce();
  });

  it("does nothing when the app took the key from Base UI", () => {
    const input = field({ dir: "rtl", app: "prevents Base UI" });
    expect(press(input, "End")).toBe(true);
    expect(caret(input)).toEqual([3, 3]);
  });
});
