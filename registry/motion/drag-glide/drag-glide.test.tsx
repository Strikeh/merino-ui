import { readFileSync } from "node:fs";
import path from "node:path";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { useRef } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { axeViolations } from "../../contract/harness";
import { animatedProperties, reducedBranches } from "../../contract/motion";
import { useDragGlide, type DragGlideOptions } from "./drag-glide";
import { Demo } from "./drag-glide.demo";

// Intent (the approved carousel and gallery plans): the hook starts after 6 px, reads release speed over
// the last 80 ms, glides to a stop or a snap point without overshoot, resists past the ends at 0.35, never
// presses the link a drag started on, and leaves touch to native scrolling.
// Intent (the approved gallery plan): the gallery drags with a finger too, a vertical swipe still scrolls
// the page, and it runs its own glide from the release speed.

const css = readFileSync(path.join(import.meta.dirname, "drag-glide.css"), "utf8");

const moves: Array<{ x: number; y: number; phase: string }> = [];
const pressed = vi.fn();

function Board({
  glide = "0.22s",
  ...options
}: { glide?: string } & Omit<DragGlideOptions, "onMove">) {
  const ref = useRef<HTMLDivElement>(null);
  useDragGlide(ref, {
    ...options,
    onMove: (point, phase) => moves.push({ ...point, phase }),
  });
  return (
    // jsdom applies no stylesheet, so the time the recipe's CSS would give is set here.
    <div ref={ref} data-testid="board" style={{ transitionDuration: glide }}>
      <a href="#card" onClick={pressed}>
        Open card
      </a>
      <input aria-label="Search" />
    </div>
  );
}

function pointer(type: string, target: Element, x: number, time: number, extra = {}) {
  const event = new MouseEvent(type, { bubbles: true, clientX: x, clientY: 0, button: 0 });
  Object.assign(event, extra);
  Object.defineProperties(event, {
    pointerId: { value: 1 },
    pointerType: { value: (extra as { kind?: string }).kind ?? "mouse" },
    timeStamp: { value: time },
  });
  fireEvent(target, event);
}

/** Presses at 0, moves through the points (x, ms) and releases at the last x. */
function drag(target: Element, points: Array<[number, number]>, release: number, extra = {}) {
  pointer("pointerdown", target, 0, 0, extra);
  for (const [x, time] of points) pointer("pointermove", target, x, time, extra);
  pointer("pointerup", target, points.at(-1)?.[0] ?? 0, release, extra);
}

function runGlide() {
  act(() => {
    for (let frame = 0; frame < 80; frame++) vi.advanceTimersToNextFrame();
  });
}

const rest = () => moves.filter((m) => m.phase === "rest");

beforeEach(() => {
  moves.length = 0;
  pressed.mockClear();
  vi.useFakeTimers({
    toFake: ["requestAnimationFrame", "cancelAnimationFrame", "setTimeout", "performance"],
  });
});
afterEach(() => vi.useRealTimers());

describe("behavior", () => {
  it("leaves a press that travels under 6 px alone", () => {
    render(<Board />);
    const link = screen.getByRole("link");
    drag(link, [[5, 10]], 20);
    fireEvent.click(link);
    expect(moves).toEqual([]);
    expect(pressed).toHaveBeenCalledTimes(1);
  });

  it("follows the pointer and does not press the link the drag started on", () => {
    render(<Board />);
    const link = screen.getByRole("link");
    drag(link, [[40, 100]], 400);
    fireEvent.click(link);
    expect(moves[0]).toEqual({ x: 40, y: 0, phase: "drag" });
    expect(pressed).not.toHaveBeenCalled();
    runGlide();
    fireEvent.click(link);
    expect(pressed).toHaveBeenCalledTimes(1);
  });

  it("shows 0.35 of the travel past a bound and returns to the bound", () => {
    render(<Board bounds={{ minX: -300, maxX: 0 }} />);
    drag(screen.getByTestId("board"), [[100, 100]], 400);
    expect(moves[0]?.x).toBeCloseTo(35);
    runGlide();
    expect(rest()).toEqual([{ x: 0, y: 0, phase: "rest" }]);
  });

  it("glides on at the release speed of the last 80 ms, never past where it rests", () => {
    render(<Board />);
    // Slow for 300 ms, then 2 px/ms over the last 40 ms: 160 ms of that carries 320 px on from 110.
    drag(
      screen.getByTestId("board"),
      [
        [10, 0],
        [30, 300],
        [110, 340],
      ],
      345,
    );
    runGlide();
    expect(rest()).toEqual([{ x: 430, y: 0, phase: "rest" }]);
    const path = moves.filter((m) => m.phase !== "drag").map((m) => m.x);
    expect(path.length).toBeGreaterThan(3);
    expect(path).toEqual([...path].sort((a, b) => a - b));
    expect(Math.max(...path)).toBe(430);
  });

  it("throws nothing when the pointer is held still before release", () => {
    render(<Board />);
    drag(
      screen.getByTestId("board"),
      [
        [10, 0],
        [90, 20],
      ],
      500,
    );
    runGlide();
    expect(rest()).toEqual([{ x: 90, y: 0, phase: "rest" }]);
  });

  it("rests on the snap point and passes where the drag began", () => {
    const snap = vi.fn((target: { x: number }) => ({ x: Math.round(target.x / 200) * 200, y: 0 }));
    render(<Board snap={snap} />);
    drag(screen.getByTestId("board"), [[130, 100]], 400);
    runGlide();
    expect(snap).toHaveBeenCalledWith({ x: 130, y: 0 }, { x: 0, y: 0 });
    expect(rest()).toEqual([{ x: 200, y: 0, phase: "rest" }]);
  });

  it("leaves touch and typing fields alone", () => {
    render(<Board />);
    drag(screen.getByTestId("board"), [[80, 10]], 20, { kind: "touch" });
    drag(screen.getByRole("textbox"), [[80, 10]], 20);
    expect(moves).toEqual([]);
  });

  it("follows a finger that sets off sideways when asked, and leaves an upward swipe to the page", () => {
    render(<Board axis="both" touch />);
    const board = screen.getByTestId("board");
    pointer("pointerdown", board, 0, 0, { kind: "touch" });
    const upward = new MouseEvent("pointermove", { bubbles: true, clientX: 3, clientY: -40 });
    Object.defineProperties(upward, { pointerId: { value: 1 }, pointerType: { value: "touch" } });
    fireEvent(board, upward);
    pointer("pointermove", board, 80, 20, { kind: "touch" });
    pointer("pointerup", board, 80, 30, { kind: "touch" });
    expect(moves).toEqual([]);
    drag(board, [[80, 10]], 200, { kind: "touch" });
    expect(moves[0]).toEqual({ x: 80, y: 0, phase: "drag" });
  });

  it("hands the release speed to onRelease and does not glide itself", () => {
    const release = vi.fn();
    render(<Board onRelease={release} />);
    // 80 px in the last 40 ms is 2 px per millisecond.
    drag(
      screen.getByTestId("board"),
      [
        [30, 300],
        [110, 340],
      ],
      345,
    );
    runGlide();
    expect(release).toHaveBeenCalledWith({ x: 2, y: 0 });
    expect(rest()).toEqual([{ x: 110, y: 0, phase: "rest" }]);
  });

  it("renders the demo without axe violations", async () => {
    vi.useRealTimers();
    const { container } = render(<Demo />);
    expect(await axeViolations(container)).toEqual([]);
  });
});

describe("reduced motion", () => {
  it("rests at once when the glide time is zero", () => {
    render(<Board glide="0s" snap={() => ({ x: 200, y: 0 })} />);
    drag(screen.getByTestId("board"), [[40, 10]], 15);
    expect(moves.map((m) => m.phase)).toEqual(["drag", "rest"]);
  });

  it("has a branch for the system setting and one for data-motion=reduced", () => {
    expect(reducedBranches(css)).toEqual({ systemSetting: true, attribute: true });
  });

  it("transitions nothing on its own", () => {
    expect(animatedProperties(css)).toEqual([]);
  });
});
