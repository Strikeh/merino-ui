import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef, useState, type CSSProperties } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { axeViolations, describeContract } from "../../contract/harness";
import { Beam, BeamPoint, type BeamActions, type BeamProps } from "./beam";
import {
  exits,
  linkKey,
  ring,
  route,
  starts,
  tour,
  type BeamLink,
  type BeamBox,
} from "./beam-model";

/*
 * Intent: the approved plan of Beam (lines between elements a person places, a light that goes round
 * each element and follows the links, send-only use, less motion, Pause). The browser spec measures
 * the drawing in Chromium; here the elements' boxes are given, and frames are stepped by hand.
 */

const box = (left: number, top: number, width: number, height: number, radius = 0): BeamBox => ({
  left,
  top,
  right: left + width,
  bottom: top + height,
  radius,
});

/** Where each point of a test stands, as the browser would report it. */
let places: Record<string, [number, number, number, number]> = {};

beforeEach(() => {
  places = { files: [0, 0, 100, 48], assistant: [200, 0, 100, 48], you: [400, 0, 100, 48] };
  HTMLElement.prototype.getBoundingClientRect = function () {
    const [x, y, width, height] = places[this.getAttribute("data-beam-point") ?? ""] ?? [
      0, 0, 0, 0,
    ];
    return new DOMRect(x, y, width, height);
  };
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

// The foundation's spring; with less motion the foundation writes it as 0ms.
const moving = { "--merino-spring-layout": "272ms linear" } as CSSProperties;
const reduced = { "--merino-spring-layout": "0ms linear" } as CSSProperties;

const chain: BeamLink[] = [
  { from: "files", to: "assistant" },
  { from: "assistant", to: "you" },
];

function Chain({ children, ...props }: Partial<BeamProps>) {
  return (
    <Beam
      label="Files go to an assistant, which answers you"
      links={chain}
      style={moving}
      {...props}
    >
      <BeamPoint id="files" label="Files">
        Files
      </BeamPoint>
      <BeamPoint id="assistant" label="Assistant">
        Assistant
      </BeamPoint>
      <BeamPoint id="you" label="You">
        You
      </BeamPoint>
      {children}
    </Beam>
  );
}

const all = (container: HTMLElement, slot: string) => [
  ...container.querySelectorAll(`[data-slot="${slot}"]`),
];
const lines = (container: HTMLElement) =>
  all(container, "beam-line").map((line) => line.getAttribute("d"));
const lights = (container: HTMLElement) =>
  all(container, "beam-light").filter((light) => light.getAttribute("visibility") === "visible");
const resting = (container: HTMLElement) =>
  container.querySelector('[data-slot="beam-drawing"]')!.hasAttribute("data-rest");

/** Lets the loop run, one 16 ms frame at a time. */
const pass = (ms: number) => act(() => void vi.advanceTimersByTime(ms));

const fakeFrames = () =>
  vi.useFakeTimers({
    toFake: [
      "setTimeout",
      "clearTimeout",
      "requestAnimationFrame",
      "cancelAnimationFrame",
      "performance",
    ],
  });

describeContract({
  slot: "beam",
  render: (props) => (
    <Beam label="Files go to an assistant" links={[]} {...props}>
      content
    </Beam>
  ),
});

describe("geometry", () => {
  it("leaves the side that faces the other element, on the axis with the larger gap", () => {
    const beside = route(box(0, 0, 100, 48), box(200, 0, 100, 48), "curved", false)!;
    expect([beside.start, beside.end, beside.heading]).toEqual([[100, 24], [200, 24], 0]);
    const under = route(box(0, 0, 100, 48), box(20, 200, 100, 48), "curved", false)!;
    expect([under.start, under.end, under.heading]).toEqual([[50, 48], [70, 200], 90]);
    const back = route(box(200, 0, 100, 48), box(0, 0, 100, 48), "square", false)!;
    expect([back.start, back.end, back.heading]).toEqual([[200, 24], [100, 24], 180]);
  });

  it("draws nothing between elements that overlap or stand under 8 px apart", () => {
    expect(route(box(0, 0, 100, 48), box(107, 0, 100, 48), "curved", false)).toBeNull();
    expect(route(box(0, 0, 100, 48), box(50, 10, 100, 48), "curved", false)).toBeNull();
    expect(route(box(0, 0, 100, 48), box(108, 0, 100, 48), "curved", false)).not.toBeNull();
  });

  it("stands the two lines of a pair 14 px apart, each on the same side of its travel", () => {
    const there = route(box(0, 0, 100, 48), box(200, 0, 100, 48), "curved", true)!;
    const back = route(box(200, 0, 100, 48), box(0, 0, 100, 48), "curved", true)!;
    expect([there.start[1], back.start[1]]).toEqual([17, 31]);
  });

  it("finds a point on an element's outline and walks on round its corners", () => {
    const outline = ring(box(0, 0, 100, 48));
    // Clockwise from the top right corner, half a pixel outside the element.
    expect(outline.near([100.5, 24])).toBeCloseTo(24.5, 0);
    // 101 by 49 with corners of half a pixel.
    expect(outline.length).toBeCloseTo(299.1, 1);
    const [first, ...rest] = outline.walk(outline.near([100.5, 24]), outline.length / 2, 1);
    expect(first![0]).toBeCloseTo(100.5, 0);
    expect(rest.at(-1)![0]).toBeCloseTo(-0.5, 0);
    expect(rest.at(-1)![1]).toBeCloseTo(24, 0);
  });
});

describe("order", () => {
  const pairs = (links: BeamLink[]) => links.map((link) => `${link.from}>${link.to}`);
  const read = (text: string): BeamLink[] =>
    text.split(" ").map((pair) => {
      const [from, to] = pair.split(">") as [string, string];
      return { from, to };
    });

  it("starts at the points with no line in, or in a circle at the first link's", () => {
    expect(starts(read("files>helper notes>helper helper>you"))).toEqual(["files", "notes"]);
    expect(starts(read("a>b b>c c>a"))).toEqual(["a"]);
  });

  it("uses each link once, and goes on past a join only once", () => {
    const links = read("order>stock order>pay stock>pack pay>pack pack>van");
    expect(pairs(tour(links, "order"))).toEqual([
      "order>stock",
      "order>pay",
      "stock>pack",
      "pay>pack",
      "pack>van",
    ]);
  });

  it("turns back only from the last point of a there and back", () => {
    const links = read("app>server server>data data>server server>app");
    expect(exits(links, "server", new Set([linkKey(links[0]!)]), "app")).toEqual([links[1]]);
    expect(pairs(tour(links, "app"))).toEqual([
      "app>server",
      "server>data",
      "data>server",
      "server>app",
    ]);
  });
});

describe("interaction", () => {
  it("draws each line from edge to edge and says what it joins", () => {
    const { container } = render(<Chain />);
    expect(lines(container)).toEqual(["M100.00 24.00L200.00 24.00", "M300.00 24.00L400.00 24.00"]);
    expect(screen.getByRole("group").getAttribute("aria-label")).toBe(
      "Files go to an assistant, which answers you",
    );
    expect(screen.getAllByRole("listitem").map((item) => item.textContent)).toEqual([
      "From Files to Assistant.",
      "From Assistant to You.",
    ]);
  });

  it("follows an element that moves, and upright elements get upright lines", async () => {
    const { container } = render(<Chain />);
    places = { files: [0, 0, 100, 48], assistant: [0, 120, 100, 48], you: [0, 240, 100, 48] };
    // A layout change, as a class on the page would make it.
    await act(() => Promise.resolve(screen.getByRole("group").setAttribute("class", "upright")));
    expect(lines(container)).toEqual(["M50.00 48.00L50.00 120.00", "M50.00 168.00L50.00 240.00"]);
  });

  it("warns of a link to a point that is not there, and draws the rest", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const { container } = render(<Chain links={[...chain, { from: "you", to: "nobody" }]} />);
    expect(lines(container)).toHaveLength(2);
    expect(warn).toHaveBeenCalledExactlyOnceWith(
      'Beam: no BeamPoint has the id "nobody", so the link from "you" to "nobody" draws nothing.',
    );
  });

  it("sends a light along the links in order, round each element, and leaves nothing behind", () => {
    fakeFrames();
    const beam = createRef<BeamActions>();
    const arrived: string[] = [];
    const { container } = render(
      <Chain every={false} actionsRef={beam} onArrive={(id) => arrived.push(id)} />,
    );
    expect(resting(container)).toBe(true);
    pass(1000);
    expect(all(container, "beam-light")).toEqual([]);

    act(() => beam.current!.send());
    pass(100);
    expect(lights(container).length).toBeGreaterThan(0);
    expect(resting(container)).toBe(false);
    expect(arrived).toEqual([]);
    pass(8000);
    expect(arrived).toEqual(["assistant", "you"]);
    expect(all(container, "beam-light")).toEqual([]);
    expect(resting(container)).toBe(true);
  });

  it("sends a light by itself every so often", () => {
    fakeFrames();
    const arrived: string[] = [];
    render(<Chain every={4000} onArrive={(id) => arrived.push(id)} />);
    pass(3900);
    expect(arrived).toEqual(["assistant", "you"]);
    pass(4000);
    expect(arrived).toEqual(["assistant", "you", "assistant", "you"]);
  });

  it("keeps a light's share of its line while the line grows", async () => {
    fakeFrames();
    places = { ...places, assistant: [400, 0, 100, 48] };
    const beam = createRef<BeamActions>();
    const { container } = render(<Chain links={[chain[0]!]} every={false} actionsRef={beam} />);
    act(() => beam.current!.send());
    /** The head's distance along the line, from the longest stroke of the tail. */
    const head = () => {
      const along = lights(container).find((light) =>
        light.getAttribute("d")!.startsWith("M100.00 24.00"),
      )!;
      const [drawn, gap] = along.getAttribute("stroke-dasharray")!.split(" ").map(Number);
      const from = -Number(along.getAttribute("stroke-dashoffset"));
      return (from + drawn!) / (gap! - 20);
    };
    // About half a second round the first element, then along its 300 px line.
    pass(900);
    const before = head();
    expect(before).toBeGreaterThan(0.2);
    expect(before).toBeLessThan(0.9);
    places = { ...places, assistant: [700, 0, 100, 48] };
    await act(() => Promise.resolve(screen.getByRole("group").setAttribute("class", "wider")));
    expect(head()).toBeCloseTo(before, 2);
  });

  it("holds while paused, and shows arrows until it plays again", () => {
    fakeFrames();
    function Controlled() {
      const [paused, setPaused] = useState(false);
      return <Chain paused={paused} onPausedChange={setPaused} />;
    }
    const { container } = render(<Controlled />);
    pass(600);
    act(() => screen.getByRole("button", { name: "Pause" }).click());
    const held = () => lights(container).map((light) => light.getAttribute("stroke-dashoffset"));
    const before = held();
    expect(before.length).toBeGreaterThan(0);
    pass(5000);
    expect(held()).toEqual(before);
    expect(resting(container)).toBe(true);
    act(() => screen.getByRole("button", { name: "Play" }).click());
    pass(100);
    expect(held()).not.toEqual(before);
    expect(resting(container)).toBe(false);
  });

  it("stays on the parent's pause until the parent changes it", () => {
    const changed = vi.fn();
    render(<Chain paused={false} onPausedChange={changed} />);
    act(() => screen.getByRole("button", { name: "Pause" }).click());
    expect(changed).toHaveBeenCalledExactlyOnceWith(true);
    expect(screen.getByRole("group").getAttribute("data-state")).toBe("playing");
  });

  it("lets nothing travel with less motion: arrows show and send lights the whole way for a moment", () => {
    fakeFrames();
    const frames = vi.spyOn(window, "requestAnimationFrame");
    const beam = createRef<BeamActions>();
    const arrived: string[] = [];
    const { container } = render(
      <Chain style={reduced} actionsRef={beam} onArrive={(id) => arrived.push(id)} />,
    );
    pass(6000);
    expect(resting(container)).toBe(true);
    expect(all(container, "beam-light")).toEqual([]);
    expect(arrived).toEqual([]);
    act(() => beam.current!.send());
    // Two lines, and the outline of all three elements.
    expect(all(container, "beam-route")).toHaveLength(5);
    expect(arrived).toEqual(["assistant", "you"]);
    pass(1600);
    expect(all(container, "beam-route")).toEqual([]);
    expect(frames).not.toHaveBeenCalled();
  });

  it("runs no frame out of view, and still reports where an event's light would arrive", () => {
    fakeFrames();
    let show: (visible: boolean) => void = () => {};
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        constructor(callback: (entries: { isIntersecting: boolean }[]) => void) {
          show = (isIntersecting) => callback([{ isIntersecting }]);
        }
        observe() {}
        disconnect() {}
      },
    );
    const beam = createRef<BeamActions>();
    const arrived: string[] = [];
    const { container } = render(<Chain actionsRef={beam} onArrive={(id) => arrived.push(id)} />);
    act(() => show(false));
    const frames = vi.spyOn(window, "requestAnimationFrame");
    pass(9000);
    act(() => beam.current!.send());
    expect(frames).not.toHaveBeenCalled();
    expect(all(container, "beam-light")).toEqual([]);
    expect(arrived).toEqual(["assistant", "you"]);
    act(() => show(true));
    pass(400);
    expect(lights(container).length).toBeGreaterThan(0);
  });

  it("holds at most twelve lights and still reports the ones past that", () => {
    fakeFrames();
    const beam = createRef<BeamActions>();
    const arrived: string[] = [];
    const { container } = render(
      <Chain every={false} actionsRef={beam} onArrive={(id) => arrived.push(id)} />,
    );
    act(() => {
      for (let i = 0; i < 13; i++) beam.current!.send();
    });
    // Two halves of 18 strokes for each of twelve.
    expect(all(container, "beam-light")).toHaveLength(12 * 2 * 18);
    expect(arrived).toEqual(["assistant", "you"]);
  });

  it("takes its words from the caller", () => {
    render(<Chain words={{ pause: "Pauzeer", link: (from, to) => `Van ${from} naar ${to}.` }} />);
    expect(screen.getByRole("button", { name: "Pauzeer" })).toBeTruthy();
    expect(screen.getAllByRole("listitem")[0]!.textContent).toBe("Van Files naar Assistant.");
  });

  it("offers no Pause button when nothing loops or when it is turned off", () => {
    const view = render(<Chain every={false} />);
    expect(screen.queryByRole("button")).toBeNull();
    view.rerender(<Chain pausable={false} />);
    expect(screen.queryByRole("button")).toBeNull();
  });
});

describe("keyboard", () => {
  it("reaches Pause after the person's own controls and toggles with Enter and Space", async () => {
    const user = userEvent.setup();
    render(
      <Chain>
        <button type="button">Own button</button>
      </Chain>,
    );
    await user.tab();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Own button" }));
    await user.tab();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Pause" }));
    await user.keyboard("{Enter}");
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Play" }));
    await user.keyboard(" ");
    expect(screen.getByRole("button", { name: "Pause" })).toBeTruthy();
  });
});

describe("axe", () => {
  it("has no violations playing, paused and with less motion", async () => {
    for (const props of [{}, { paused: true }, { style: reduced }]) {
      const { container, unmount } = render(<Chain {...props} />);
      expect(await axeViolations(container)).toEqual([]);
      unmount();
    }
  });

  it("can fail", async () => {
    const { container } = render(
      <Chain>
        <button type="button" />
      </Chain>,
    );
    expect(await axeViolations(container)).not.toEqual([]);
  });
});
