import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { axeViolations, describeContract } from "../../contract/harness";
import { getActiveIndex, OnThisPage, type OnThisPageProps } from "./on-this-page";

const items = [
  { id: "overview", label: "Overview" },
  { id: "setup", label: "Setup" },
  { id: "options", label: "Options", level: 2 as const },
  { id: "help", label: "Troubleshooting" },
];

// jsdom has no layout, so each heading's top is set by the test, as scrolling would set it.
const tops: Record<string, number> = {};
function Page(props: Partial<OnThisPageProps>) {
  return (
    <>
      <OnThisPage items={items} {...props} />
      {items.map((item) => (
        <h2 key={item.id} id={item.id}>
          {item.label}
        </h2>
      ))}
    </>
  );
}

function scrollTo(next: Record<string, number>) {
  Object.assign(tops, next);
  return act(async () => {
    document.dispatchEvent(new Event("scroll"));
    await new Promise((resolve) => requestAnimationFrame(() => resolve(undefined)));
  });
}

const originalRect = Object.getOwnPropertyDescriptor(Element.prototype, "getBoundingClientRect")!;
function stubLayout() {
  Element.prototype.getBoundingClientRect = function (this: Element) {
    const top = tops[this.id] ?? 0;
    return { top, bottom: top, left: 0, right: 0, width: 0, height: 0, x: 0, y: top } as DOMRect;
  };
  Object.defineProperty(HTMLElement.prototype, "offsetTop", {
    configurable: true,
    get(this: HTMLElement) {
      const link = this.closest("li");
      return link ? [...(link.parentElement?.children ?? [])].indexOf(link) * 28 : 0;
    },
  });
  Object.defineProperty(HTMLElement.prototype, "offsetHeight", {
    configurable: true,
    get: () => 28,
  });
  // A page far taller than the window, so it is not at its end unless a test scrolls there.
  Object.defineProperty(document.documentElement, "scrollHeight", {
    configurable: true,
    get: () => 5000,
  });
}
function resetLayout() {
  Object.defineProperty(Element.prototype, "getBoundingClientRect", originalRect);
  delete (HTMLElement.prototype as unknown as Record<string, unknown>)["offsetTop"];
  delete (HTMLElement.prototype as unknown as Record<string, unknown>)["offsetHeight"];
  delete (document.documentElement as unknown as Record<string, unknown>)["scrollHeight"];
  for (const key of Object.keys(tops)) delete tops[key];
}
afterEach(resetLayout);

/** Where the lit part of the line starts and how long it is, as distances along its path. */
function litPart(container: HTMLElement) {
  const bar = container.querySelector('[data-slot="on-this-page-bar"]')!;
  const [size, length] = bar.getAttribute("stroke-dasharray")!.split(" ").map(Number);
  return { size: size!, start: size! + length! - Number(bar.getAttribute("stroke-dashoffset")) };
}

describeContract({
  slot: "on-this-page",
  render: (props) => <OnThisPage items={items} {...props} />,
});

describe("getActiveIndex", () => {
  // Intent: the same rule as the docs site's On this page column, which this item must behave like.
  it.each([
    { tops: [-400, -50, 300, 700], offset: 96, atEnd: false, expected: 1 },
    { tops: [200, 500, 900], offset: 96, atEnd: false, expected: 0 },
    { tops: [-900, -500, -100, 40], offset: 96, atEnd: false, expected: 3 },
    { tops: [-900, -500, 100, 400], offset: 96, atEnd: true, expected: 3 },
    { tops: [], offset: 96, atEnd: false, expected: -1 },
  ])("picks $expected for $tops at the end $atEnd", ({ tops, offset, atEnd, expected }) => {
    expect(getActiveIndex(tops, offset, atEnd)).toBe(expected);
  });
});

describe("interaction", () => {
  it("is a navigation landmark named On this page with a link per heading", () => {
    render(<Page />);
    expect(screen.getByRole("navigation", { name: "On this page" })).toBeTruthy();
    expect(screen.getAllByRole("link").map((a) => a.getAttribute("href"))).toEqual([
      "#overview",
      "#setup",
      "#options",
      "#help",
    ]);
  });

  it("marks the first section in view before anything has scrolled", () => {
    stubLayout();
    Object.assign(tops, { overview: 120, setup: 600, options: 900, help: 1300 });
    render(<Page />);
    expect(screen.getByRole("link", { name: "Overview" }).getAttribute("aria-current")).toBe(
      "location",
    );
  });

  it("moves aria-current=location to the section in view as the page scrolls", async () => {
    stubLayout();
    Object.assign(tops, { overview: 120, setup: 600, options: 900, help: 1300 });
    render(<Page />);
    await scrollTo({ overview: -500, setup: 50, options: 450, help: 850 });
    const current = screen.getAllByRole("link").filter((a) => a.hasAttribute("aria-current"));
    expect(current.map((a) => a.textContent)).toEqual(["Setup"]);
    expect(current[0]!.getAttribute("aria-current")).toBe("location");
  });

  it("marks the last section when the page is scrolled to its end", async () => {
    stubLayout();
    Object.assign(tops, { overview: 120, setup: 600, options: 900, help: 1300 });
    render(<Page />);
    const scrollY = vi.spyOn(window, "scrollY", "get").mockReturnValue(5000 - window.innerHeight);
    await scrollTo({ overview: -3000, setup: -2500, options: -2000, help: 300 });
    expect(screen.getByRole("link", { name: "Troubleshooting" }).getAttribute("aria-current")).toBe(
      "location",
    );
    scrollY.mockRestore();
  });

  it("reports the section that comes into view", async () => {
    stubLayout();
    Object.assign(tops, { overview: 120, setup: 600, options: 900, help: 1300 });
    const onValueChange = vi.fn();
    render(<Page onValueChange={onValueChange} />);
    await scrollTo({ overview: -500, setup: 50, options: 450, help: 850 });
    expect(onValueChange).toHaveBeenLastCalledWith("setup");
  });

  it("stays on the parent's section until it changes (controlled)", async () => {
    stubLayout();
    Object.assign(tops, { overview: 120, setup: 600, options: 900, help: 1300 });
    render(<Page value="help" />);
    await scrollTo({ overview: -500, setup: 50, options: 450, help: 850 });
    expect(screen.getByRole("link", { name: "Troubleshooting" }).getAttribute("aria-current")).toBe(
      "location",
    );
  });

  // Intent: the approved plan for the curving line: at rest it starts and ends 5 px inside the row, the
  // first paint does not glide, and a change of section glides, the leading end first. Rows are 28 px.
  it("rests 5 px inside the row in view, at once on first paint", () => {
    stubLayout();
    Object.assign(tops, { overview: 120, setup: 600, options: 900, help: 1300 });
    const { container } = render(<Page />);
    const { start, size } = litPart(container);
    expect(start).toBeCloseTo(5);
    expect(size).toBeCloseTo(18);
  });

  it("glides to the next section with its leading end first", async () => {
    stubLayout();
    Object.assign(tops, { overview: 120, setup: 600, options: 900, help: 1300 });
    const { container } = render(<Page />);
    await scrollTo({ overview: -500, setup: 50, options: 450, help: 850 });
    expect(litPart(container).start).toBeLessThan(20);
    await waitFor(() => expect(litPart(container).size).toBeGreaterThan(24), { interval: 10 });
    expect(litPart(container).start).toBeLessThan(33);
    await waitFor(() => expect(litPart(container).start).toBeCloseTo(33, 1), { timeout: 3000 });
  });

  // Intent: the approved plan: with reduced motion the line stands in its new place at once.
  it.each(["data-motion", "the system setting"])(
    "moves at once when %s asks for less",
    async (by) => {
      stubLayout();
      Object.assign(tops, { overview: 120, setup: 600, options: 900, help: 1300 });
      if (by === "the system setting")
        vi.stubGlobal("matchMedia", (media: string) => ({ matches: media.includes("reduce") }));
      const { container } = render(
        <div data-motion={by === "data-motion" ? "reduced" : undefined}>
          <Page />
        </div>,
      );
      await scrollTo({ overview: -500, setup: 50, options: 450, help: 850 });
      expect(litPart(container).start).toBeCloseTo(33);
      vi.unstubAllGlobals();
    },
  );

  // Intent: the approved plan: the faint line stays in the component, bent along the same path.
  it("draws its faint line along the path of the lit part, both hidden from assistive technology", () => {
    stubLayout();
    const { container } = render(<Page />);
    const bar = container.querySelector('[data-slot="on-this-page-bar"]')!;
    const track = container.querySelector('[data-slot="on-this-page-track"]')!;
    expect(track.getAttribute("d")).toBe(bar.getAttribute("d"));
    // From beside Setup, a section, to beside Options, its sub-heading, 12 px further in.
    expect(track.getAttribute("d")).toContain("C1 56 13 56 13 64");
    expect(bar.closest("svg")!.getAttribute("aria-hidden")).toBe("true");
  });

  it("indents sub-headings and hides the heading when it is null", () => {
    const { container } = render(<Page heading={null} />);
    expect(
      container.querySelector('[data-slot="on-this-page-link"][data-level="2"]')?.textContent,
    ).toBe("Options");
    expect(container.querySelector('[data-slot="on-this-page-title"]')).toBeNull();
  });
});

describe("keyboard", () => {
  it("tabs through the links in page order", async () => {
    render(<Page />);
    await userEvent.tab();
    expect(screen.getByRole("link", { name: "Overview" })).toBe(document.activeElement);
    await userEvent.tab();
    expect(document.activeElement).toBe(screen.getByRole("link", { name: "Setup" }));
  });
});

describe("axe", () => {
  it("has no axe violations in its default state", async () => {
    const { container } = render(<Page />);
    expect(await axeViolations(container)).toEqual([]);
  });

  it("flags a link without a name, proving the check can fail", async () => {
    const { container } = render(<OnThisPage items={[{ id: "x", label: "" }]} />);
    expect((await axeViolations(container)).join()).toContain("link-name");
  });
});
