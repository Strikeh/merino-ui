import { DirectionProvider, useDirection } from "@base-ui/react/direction-provider";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { axeViolations, describeContract } from "../../contract/harness";
import { ScrollArea, type ScrollAreaProps } from "./scroll-area";

function Example({ children, ...props }: Partial<ScrollAreaProps>) {
  return (
    <ScrollArea aria-label="Release notes" {...props}>
      <p>2.4 adds CSV export.</p>
      <p>2.3 fixes the date picker.</p>
      {children}
    </ScrollArea>
  );
}

const viewport = (container: HTMLElement) =>
  container.querySelector<HTMLElement>('[data-slot="scroll-area-viewport"]');
const scrollbars = (container: HTMLElement) =>
  Array.from(container.querySelectorAll<HTMLElement>('[data-slot="scroll-area-scrollbar"]'));

describeContract({
  slot: "scroll-area",
  render: (props) => <Example {...props} />,
});

describe("interaction", () => {
  it("shows its content inside a native scrolling viewport", () => {
    const { container } = render(<Example />);
    expect(viewport(container)?.textContent).toContain("2.4 adds CSV export.");
    expect(viewport(container)?.className).not.toContain("overflow-hidden");
  });

  // Intent: the ask for a log that can be sent to its newest line, as in the example of that name.
  it("hands the element that scrolls to viewportRef, and the box around it to ref", () => {
    const scrolls = createRef<HTMLDivElement>();
    const box = createRef<HTMLDivElement>();
    const { container } = render(<Example viewportRef={scrolls} ref={box} />);
    expect(scrolls.current).not.toBeNull();
    expect(scrolls.current).toBe(viewport(container));
    expect(box.current?.getAttribute("data-slot")).toBe("scroll-area");
  });

  it("names the scrolling region", () => {
    const { container } = render(<Example />);
    expect(viewport(container)?.getAttribute("aria-label")).toBe("Release notes");
  });

  it("fades the edges by default and not with fade off", () => {
    const faded = render(<Example />);
    expect(viewport(faded.container)?.className).toContain("mask-image");
    faded.unmount();
    const plain = render(<Example fade={false} />);
    expect(viewport(plain.container)?.className).not.toContain("mask-image");
  });

  it("draws a vertical scrollbar by default", () => {
    const { container } = render(<Example />);
    expect(scrollbars(container).map((bar) => bar.getAttribute("data-orientation"))).toEqual([
      "vertical",
    ]);
  });

  it("draws a horizontal scrollbar for horizontal and both for both", () => {
    const horizontal = render(<Example orientation="horizontal" />);
    expect(
      scrollbars(horizontal.container).map((bar) => bar.getAttribute("data-orientation")),
    ).toEqual(["horizontal"]);
    horizontal.unmount();
    const both = render(<Example orientation="both" />);
    expect(scrollbars(both.container).map((bar) => bar.getAttribute("data-orientation"))).toEqual([
      "vertical",
      "horizontal",
    ]);
  });

  it("keeps the scrollbar invisible until the area is hovered or scrolled", () => {
    const { container } = render(<Example />);
    const classes = scrollbars(container)[0]?.className.split(/\s+/) ?? [];
    expect(classes).toContain("opacity-0");
    expect(classes).toContain("data-hovering:opacity-100");
    expect(classes).toContain("data-scrolling:opacity-100");
  });
});

// The browser spec proves what these classes do; jsdom has no layout, so the sizes are given here.
describe("overscroll", () => {
  const sized = (sizes: { scrollWidth: number; scrollHeight: number }) => {
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(200);
    vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(100);
    vi.spyOn(HTMLElement.prototype, "scrollWidth", "get").mockReturnValue(sizes.scrollWidth);
    vi.spyOn(HTMLElement.prototype, "scrollHeight", "get").mockReturnValue(sizes.scrollHeight);
  };
  const overscroll = (container: HTMLElement) =>
    viewport(container)
      ?.className.split(/\s+/)
      .filter((name) => name.includes("overscroll"));
  afterEach(() => vi.restoreAllMocks());

  it("keeps a scroll to itself only in a direction that has something to scroll", async () => {
    sized({ scrollWidth: 600, scrollHeight: 100 });
    const { container } = render(<Example orientation="both" />);
    await waitFor(() => expect(overscroll(container)).toEqual(["overscroll-x-contain"]));
  });

  it("leaves up and down to the page when it is horizontal, also when its content is taller", async () => {
    sized({ scrollWidth: 600, scrollHeight: 400 });
    const { container } = render(<Example orientation="horizontal" />);
    await waitFor(() => expect(overscroll(container)).toEqual(["overscroll-x-contain"]));
  });

  it("lets an overscroll utility from the caller win", async () => {
    sized({ scrollWidth: 600, scrollHeight: 400 });
    const { container } = render(
      <Example orientation="both" viewportClassName="overscroll-y-auto" />,
    );
    await waitFor(() =>
      expect(overscroll(container)).toEqual(["overscroll-x-contain", "overscroll-y-auto"]),
    );
  });
});

describe("keyboard", () => {
  it("leaves the tab order to the content and does not trap focus", async () => {
    render(
      <>
        <button type="button">Before</button>
        <Example>
          <button type="button">Inside</button>
        </Example>
        <button type="button">After</button>
      </>,
    );
    await userEvent.tab();
    await userEvent.tab();
    expect(document.activeElement?.textContent).toBe("Inside");
    await userEvent.tab();
    expect(document.activeElement?.textContent).toBe("After");
  });
});

// Intent: the area turns its own scrollbar round and leaves alone what the app puts in it, such as a
// left-to-right code sample with Base UI parts of its own on a right-to-left page.
it("gives its content the direction the app gave, not its own", () => {
  function Reads() {
    return <output>{useDirection()}</output>;
  }
  const { rerender } = render(
    <Example dir="rtl">
      <Reads />
    </Example>,
  );
  expect(screen.getByRole("status").textContent).toBe("ltr");
  rerender(
    <DirectionProvider direction="rtl">
      <Example dir="ltr">
        <Reads />
      </Example>
    </DirectionProvider>,
  );
  expect(screen.getByRole("status").textContent).toBe("rtl");
});

describe("axe", () => {
  it("has no violations when named", async () => {
    const { container } = render(<Example orientation="both" />);
    expect(await axeViolations(container)).toEqual([]);
  });

  it("flags a control without a name inside it, proving the check can fail", async () => {
    const { container } = render(
      <ScrollArea aria-label="Actions">
        <button type="button" />
      </ScrollArea>,
    );
    expect((await axeViolations(container)).join()).toContain("button-name");
    expect(screen.getAllByRole("button")).toHaveLength(1);
  });
});
