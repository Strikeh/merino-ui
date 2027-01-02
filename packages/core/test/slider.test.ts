import { cleanup, render } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { findableScrollingSliderInput, findableSliderInput } from "../src/index.js";

function rangeInput(): HTMLInputElement {
  const input = document.createElement("input");
  input.type = "range";
  findableSliderInput(input);
  return input;
}

/** What a press does to the input: the browser's range input acts on it unless the event is canceled. */
const canceled = (input: HTMLInputElement, type: string) =>
  !input.dispatchEvent(new Event(type, { bubbles: true, cancelable: true }));

describe("findableSliderInput", () => {
  it("keeps the browser from answering a mouse press or a touch, and lets both bubble on", () => {
    const input = rangeInput();
    const thumb = document.createElement("div");
    thumb.append(input);
    const reached: string[] = [];
    for (const type of ["mousedown", "touchstart"])
      thumb.addEventListener(type, (event) => reached.push(event.type));
    expect(canceled(input, "mousedown")).toBe(true);
    expect(canceled(input, "touchstart")).toBe(true);
    expect(reached).toEqual(["mousedown", "touchstart"]);
  });

  it("leaves a press on a disabled input alone, so it takes the focus off another field", () => {
    const input = rangeInput();
    input.disabled = true;
    expect(canceled(input, "touchstart")).toBe(false);
  });

  it("accepts the null React passes when the input goes away", () => {
    expect(() => findableSliderInput(null)).not.toThrow();
  });
});

// Intent: a round chart is its own slider over the whole drawing, so a swipe that starts on it must
// still scroll the page.
describe("findableScrollingSliderInput", () => {
  it("leaves a touch to the page and still keeps a mouse press from the range input", () => {
    const input = document.createElement("input");
    input.type = "range";
    findableScrollingSliderInput(input);
    expect(canceled(input, "touchstart")).toBe(false);
    expect(canceled(input, "mousedown")).toBe(true);
    expect(input.style.touchAction).toBe("pan-y");
    // Unclipped, so a screen reader that points at the drawing finds it.
    expect(input.style.clipPath).toBe("none");
  });
});

// Intent: a finger that lands while the page still glides from a swipe sends a touchstart that nothing can
// cancel, and the browser's range input then follows that finger. None of it reaches the slider, whose own
// value stays in the input, and the next step of a screen reader does.
describe("findableSliderInput under a touch that cannot be canceled", () => {
  afterEach(cleanup);

  function slider() {
    const onChange = vi.fn((event: { currentTarget: HTMLInputElement }) => {
      heard.push(event.currentTarget.value);
    });
    const heard: string[] = [];
    const element = (value: number) =>
      createElement("input", { type: "range", value, onChange, ref: findableSliderInput });
    const { container, rerender } = render(element(40));
    const input = container.querySelector("input")!;
    return { input, heard, slideTo: (value: number) => rerender(element(value)) };
  }
  const touch = (input: HTMLInputElement, type: string, fingersLeft = 0) => {
    const event = new TouchEvent(type, { bubbles: true, cancelable: false });
    Object.defineProperty(event, "targetTouches", { value: Array(fingersLeft).fill({}) });
    input.dispatchEvent(event);
  };
  /** The browser sets the value past the setter that React puts on the input. */
  const browserMoves = (input: HTMLInputElement, value: string) => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(input, value);
    input.dispatchEvent(new Event("input", { bubbles: true }));
  };
  const nextTask = () => new Promise((resolve) => setTimeout(resolve));

  it("keeps the slider's value, and the one a drag has brought it to", () => {
    const { input, heard, slideTo } = slider();
    const others = vi.fn();
    for (const node of [input, input.parentElement!]) node.addEventListener("input", others);
    touch(input, "touchstart");
    browserMoves(input, "100");
    expect(input.value).toBe("40");
    slideTo(55);
    browserMoves(input, "0");
    expect(input.value).toBe("55");
    expect(heard).toEqual([]);
    expect(others).not.toHaveBeenCalled();
  });

  it.each(["touchend", "touchcancel"])(
    "drops the browser's last move, which comes after %s, and then hears a screen reader's step",
    async (type) => {
      const { input, heard } = slider();
      touch(input, "touchstart");
      touch(input, type);
      browserMoves(input, "100");
      expect(input.value).toBe("40");
      expect(heard).toEqual([]);
      await nextTask();
      browserMoves(input, "41");
      expect(heard).toEqual(["41"]);
    },
  );

  it("keeps the value for a finger that lands right after another, or stays when another lifts", async () => {
    const { input, heard } = slider();
    touch(input, "touchstart", 1);
    touch(input, "touchend");
    touch(input, "touchstart", 1);
    await nextTask();
    browserMoves(input, "100");
    expect(input.value).toBe("40");
    touch(input, "touchstart", 2);
    touch(input, "touchend", 1);
    await nextTask();
    browserMoves(input, "100");
    expect(input.value).toBe("40");
    expect(heard).toEqual([]);
  });
});
