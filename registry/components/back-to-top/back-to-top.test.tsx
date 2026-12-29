import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef, type ComponentProps } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { axeViolations, describeContract, themeOf } from "../../contract/harness";
import { BackToTop, scrollProgress } from "./back-to-top";

// Intent source: the back-to-top plan (a ring that fills with the scroll and closes at the end, shown
// after one screen, focus on the title before the return, an instant return under reduced motion).
describeContract({ slot: "back-to-top", render: (props) => <BackToTop {...props} /> });

/** A scroll container 400 px tall over 2400 px of content, so its range is 2000 px. */
function renderScroller(props: Partial<ComponentProps<typeof BackToTop>> = {}) {
  const ref = createRef<HTMLDivElement>();
  const scrollTo = vi.fn();
  const view = render(
    <div ref={ref} data-testid="scroller">
      <h1>Shipping rates</h1>
      <p>Parcels to Ghent, Antwerp and Leuven leave the warehouse on weekdays.</p>
      <BackToTop target={ref} {...props} />
    </div>,
  );
  const scroller = ref.current!;
  Object.defineProperty(scroller, "clientHeight", { configurable: true, value: 400 });
  Object.defineProperty(scroller, "scrollHeight", { configurable: true, value: 2400 });
  scroller.scrollTo = scrollTo as typeof scroller.scrollTo;
  const scrollToY = async (top: number) => {
    scroller.scrollTop = top;
    scroller.dispatchEvent(new Event("scroll"));
    await act(() => new Promise((done) => requestAnimationFrame(() => done(undefined))));
  };
  const button = () => view.container.querySelector<HTMLElement>('[data-slot="back-to-top"]')!;
  const fill = () => view.container.querySelector<SVGElement>('[data-slot="back-to-top-fill"]')!;
  return { ...view, scroller, scrollTo, scrollToY, button, fill };
}

describe("scrollProgress", () => {
  it("is 0 at the top, the share of the range in between and 1 at the end", () => {
    expect(scrollProgress(0, 2400, 400)).toBe(0);
    expect(scrollProgress(500, 2400, 400)).toBe(0.25);
    expect(scrollProgress(1000, 2400, 400)).toBe(0.5);
    expect(scrollProgress(2000, 2400, 400)).toBe(1);
  });

  it("counts a fractional stop within the last pixel as the end", () => {
    expect(scrollProgress(1999.4, 2400, 400)).toBe(1);
  });

  it("is 0 when nothing scrolls", () => {
    expect(scrollProgress(0, 400, 400)).toBe(0);
  });
});

describe("interaction", () => {
  it("is hidden and inert at the top, with no fill on the ring", async () => {
    const { button, fill } = renderScroller();
    await waitFor(() => expect(button().dataset["state"]).toBe("hidden"));
    expect(button().hasAttribute("inert")).toBe(true);
    expect(fill().style.visibility).toBe("hidden");
  });

  // Intent source: a reader's report that the button left while the page was still scrolled partway down.
  it("shows once the scroller has moved its own height, then stays until it is back at the top", async () => {
    const { button, scrollToY } = renderScroller();
    await scrollToY(399);
    expect(button().dataset["state"]).toBe("hidden");
    await scrollToY(400);
    expect(button().dataset["state"]).toBe("shown");
    expect(button().hasAttribute("inert")).toBe(false);
    await scrollToY(399);
    expect(button().dataset["state"]).toBe("shown");
    await scrollToY(1);
    expect(button().dataset["state"]).toBe("shown");
    expect(button().hasAttribute("inert")).toBe(false);
    await scrollToY(0);
    expect(button().dataset["state"]).toBe("hidden");
    expect(button().hasAttribute("inert")).toBe(true);
    await scrollToY(399);
    expect(button().dataset["state"]).toBe("hidden");
  });

  it("shows after showAfter pixels when given", async () => {
    const { button, scrollToY } = renderScroller({ showAfter: 80 });
    await scrollToY(80);
    expect(button().dataset["state"]).toBe("shown");
  });

  it("fills the ring with the share scrolled: a half at the middle, closed at the end", async () => {
    const { fill, scrollToY } = renderScroller();
    await scrollToY(1000);
    expect(fill().style.strokeDasharray).toBe("50 100");
    expect(fill().style.visibility).toBe("visible");
    await scrollToY(2000);
    expect(fill().style.strokeDasharray).toBe("100 100");
  });

  it("colours the fill with the accent track by default and the text colour when neutral", () => {
    const { container } = render(
      <>
        <BackToTop />
        <BackToTop tone="neutral" label="Back to the top of the list" />
      </>,
    );
    const fills = container.querySelectorAll('[data-slot="back-to-top-fill"]');
    expect(fills[0]!.getAttribute("class")).toContain("stroke-track-on");
    expect(fills[1]!.getAttribute("class")).toContain("stroke-fg");
  });

  it("is named Back to top by default and by its label otherwise", async () => {
    const first = renderScroller();
    await first.scrollToY(1500);
    expect(screen.getByRole("button", { name: "Back to top" })).toBe(first.button());
    first.unmount();
    const second = renderScroller({ label: "Back to the top of the list" });
    await second.scrollToY(1500);
    expect(screen.getByRole("button", { name: "Back to the top of the list" })).toBe(
      second.button(),
    );
  });

  it("leaves the accessibility tree while hidden", async () => {
    const { scrollToY } = renderScroller();
    await scrollToY(100);
    expect(screen.queryByRole("button", { name: "Back to top" })).toBeNull();
  });

  it("moves focus to the first h1 before it scrolls back to the top, smoothly", async () => {
    const { button, scrollTo, scrollToY } = renderScroller();
    await scrollToY(1500);
    const heading = screen.getByRole("heading", { name: "Shipping rates" });
    let focusedWhenScrolled: Element | null = null;
    scrollTo.mockImplementation(() => (focusedWhenScrolled = document.activeElement));
    await userEvent.click(button());
    expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: "smooth" });
    expect(focusedWhenScrolled).toBe(heading);
    expect(heading.getAttribute("tabindex")).toBe("-1");
  });

  it("moves focus to focusTarget when given", async () => {
    const own = createRef<HTMLHeadingElement>();
    const { button, scrollToY } = renderScroller({ focusTarget: own });
    render(<h2 ref={own}>Rates by country</h2>);
    await scrollToY(1500);
    await userEvent.click(button());
    expect(document.activeElement).toBe(own.current);
  });

  it("jumps back instantly under data-motion=reduced", async () => {
    const { button, scrollTo, scrollToY, scroller } = renderScroller();
    scroller.setAttribute("data-motion", "reduced");
    await scrollToY(1500);
    await userEvent.click(button());
    expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: "instant" });
  });

  describe("with the system asking for less motion", () => {
    afterEach(() => vi.unstubAllGlobals());

    it("jumps back instantly", async () => {
      const reduceQuery = "(prefers-reduced-motion: reduce)";
      vi.stubGlobal("matchMedia", (media: string) => ({ matches: media === reduceQuery, media }));
      const { button, scrollTo, scrollToY } = renderScroller();
      await scrollToY(1500);
      await userEvent.click(button());
      expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: "instant" });
    });
  });

  it("calls onClick and leaves the scroll alone when the handler prevents the default", async () => {
    const onClick = vi.fn((event: { preventDefault: () => void }) => event.preventDefault());
    const { button, scrollTo, scrollToY } = renderScroller({ onClick });
    await scrollToY(1500);
    await userEvent.click(button());
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(scrollTo).not.toHaveBeenCalled();
  });

  it("shows the tooltip inside the container, within its theme", async () => {
    const section = document.createElement("section");
    section.dataset["theme"] = "dark";
    document.body.append(section);
    const { button, scrollToY } = renderScroller({ container: section });
    await scrollToY(400);
    await userEvent.hover(button());
    expect(themeOf(await screen.findByRole("tooltip"))).toBe("dark");
    section.remove();
  });
});

// Intent: the ring tells the truth when rows load, leave or reflow, without waiting for the next scroll.
describe("content that changes size without a scroll", () => {
  const observers = new Set<FakeResizeObserver>();
  class FakeResizeObserver {
    boxes = new Set<Element>();
    constructor(private readonly callback: () => void) {
      observers.add(this);
    }
    observe(box: Element) {
      this.boxes.add(box);
    }
    unobserve(box: Element) {
      this.boxes.delete(box);
    }
    disconnect() {
      this.boxes.clear();
    }
    /** Reports a new size for `box`, as a browser does, only to an observer that watches it. */
    static resize(box: Element) {
      for (const observer of observers) if (observer.boxes.has(box)) observer.callback();
    }
  }

  const twoFrames = () =>
    act(
      () =>
        new Promise((done) =>
          requestAnimationFrame(() => requestAnimationFrame(() => done(undefined))),
        ),
    );
  const setHeight = (scroller: HTMLElement, value: number) =>
    Object.defineProperty(scroller, "scrollHeight", { configurable: true, value });

  beforeEach(() => vi.stubGlobal("ResizeObserver", FakeResizeObserver));
  afterEach(() => {
    observers.clear();
    vi.unstubAllGlobals();
  });

  it("follows a box in the scroller that grows, then shrinks", async () => {
    const { scroller, fill, scrollToY } = renderScroller();
    await scrollToY(1000);
    expect(fill().style.strokeDasharray).toBe("50 100");
    const text = screen.getByText(/^Parcels to Ghent/);
    setHeight(scroller, 4400);
    FakeResizeObserver.resize(text);
    await twoFrames();
    expect(fill().style.strokeDasharray).toBe("25 100");
    setHeight(scroller, 1650);
    FakeResizeObserver.resize(text);
    await twoFrames();
    expect(fill().style.strokeDasharray).toBe("80 100");
  });

  it("follows a box that arrives later, and keeps following it as it grows", async () => {
    const { scroller, fill, scrollToY } = renderScroller();
    await scrollToY(1000);
    const late = document.createElement("p");
    setHeight(scroller, 4400);
    scroller.append(late);
    await twoFrames();
    expect(fill().style.strokeDasharray).toBe("25 100");
    setHeight(scroller, 5400);
    FakeResizeObserver.resize(late);
    await twoFrames();
    expect(fill().style.strokeDasharray).toBe("20 100");
  });

  it("follows text written into a box that keeps its own size", async () => {
    const { scroller, fill, scrollToY } = renderScroller();
    await scrollToY(1000);
    setHeight(scroller, 4400);
    screen.getByText(/^Parcels to Ghent/).firstChild!.nodeValue = "Parcels leave on weekdays.";
    await twoFrames();
    expect(fill().style.strokeDasharray).toBe("25 100");
  });

  it("stops watching a box that leaves, and everything once it unmounts", async () => {
    const { scroller, unmount } = renderScroller();
    const late = document.createElement("p");
    const watched = () => [...observers].some(({ boxes }) => boxes.has(late));
    scroller.append(late);
    await twoFrames();
    expect(watched()).toBe(true);
    late.remove();
    await twoFrames();
    expect(watched()).toBe(false);
    unmount();
    expect([...observers].flatMap(({ boxes }) => [...boxes])).toEqual([]);
  });
});

describe("keyboard", () => {
  it("presses with Enter and with Space once shown", async () => {
    const { button, scrollTo, scrollToY } = renderScroller();
    await scrollToY(1500);
    button().focus();
    await userEvent.keyboard("{Enter}");
    button().focus();
    await userEvent.keyboard(" ");
    expect(scrollTo).toHaveBeenCalledTimes(2);
  });

  it("opens the tooltip on focus once shown", async () => {
    const { button, scrollToY } = renderScroller();
    await scrollToY(1500);
    await userEvent.tab();
    expect(document.activeElement).toBe(button());
    expect((await screen.findByRole("tooltip")).textContent).toBe("Back to top");
  });
});

describe("axe", () => {
  it("has no violations hidden or shown, in both tones", async () => {
    const { container, scrollToY } = renderScroller({ tone: "neutral" });
    expect(await axeViolations(container)).toEqual([]);
    await scrollToY(1500);
    expect(await axeViolations(container)).toEqual([]);
  });

  it("flags an empty label, proving the check can fail", async () => {
    const { container, scrollToY } = renderScroller({ label: "" });
    await scrollToY(1500);
    expect((await axeViolations(container)).join()).toContain("button-name");
  });
});
