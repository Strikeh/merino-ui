import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useRef, useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { axeViolations, describeContract } from "../../contract/harness";
import { Tabs, TabsList, TabsPanel, TabsTab, type TabsProps } from "./tabs";

function Example(props: Omit<TabsProps, "children">) {
  return (
    <Tabs defaultValue="one" {...props}>
      <TabsList aria-label="Sections">
        <TabsTab value="one">One</TabsTab>
        <TabsTab value="two">Two</TabsTab>
        <TabsTab value="three" disabled>
          Three
        </TabsTab>
        <TabsTab value="four">Four</TabsTab>
      </TabsList>
      <TabsPanel value="one">Panel one</TabsPanel>
      <TabsPanel value="two">Panel two</TabsPanel>
      <TabsPanel value="three">Panel three</TabsPanel>
      <TabsPanel value="four">Panel four</TabsPanel>
    </Tabs>
  );
}

describeContract({
  slot: "tabs",
  render: (props) => <Example {...props} />,
});

describe("interaction", () => {
  it("shows the panel of the selected tab and switches on click (uncontrolled)", async () => {
    render(<Example />);
    expect(screen.getByRole("tab", { name: "One" }).getAttribute("aria-selected")).toBe("true");
    expect(screen.getByText("Panel one")).toBeTruthy();
    await userEvent.click(screen.getByRole("tab", { name: "Two" }));
    expect(screen.getByText("Panel two")).toBeTruthy();
    expect(screen.queryByText("Panel one")).toBeNull();
  });

  it("reports the new value and stays on the parent's value until it changes (controlled)", async () => {
    const onValueChange = vi.fn();
    render(<Example value="one" onValueChange={onValueChange} />);
    await userEvent.click(screen.getByRole("tab", { name: "Two" }));
    expect(onValueChange).toHaveBeenCalledWith("two");
    expect(screen.getByRole("tab", { name: "One" }).getAttribute("aria-selected")).toBe("true");
  });

  it("follows a controlled value that the parent updates", async () => {
    function Controlled() {
      const [value, setValue] = useState("one");
      return <Example value={value} onValueChange={setValue} />;
    }
    render(<Controlled />);
    await userEvent.click(screen.getByRole("tab", { name: "Four" }));
    expect(screen.getByText("Panel four")).toBeTruthy();
  });

  it("does not select a disabled tab", async () => {
    render(<Example />);
    await userEvent.click(screen.getByRole("tab", { name: "Three" }));
    expect(screen.getByRole("tab", { name: "One" }).getAttribute("aria-selected")).toBe("true");
  });

  // jsdom has no layout: apps/playground/e2e/tabs-narrow.spec.ts measures what the minimum does.
  it("holds a line list open around its tabs, unless the caller makes the list itself scroll", () => {
    const minimum = (className?: string) => {
      const { unmount } = render(
        <Tabs defaultValue="one">
          <TabsList aria-label="Sections" className={className}>
            <TabsTab value="one">One</TabsTab>
          </TabsList>
        </Tabs>,
      );
      const classes = [...screen.getByRole("tablist").classList];
      unmount();
      return classes.filter((name) => name.startsWith("min-w-"));
    };
    expect(minimum()).toEqual(["min-w-fit"]);
    expect(minimum("w-full overflow-x-auto")).toEqual([]);
    expect(minimum("max-sm:overflow-x-scroll")).toEqual([]);
    expect(minimum("min-w-40")).toEqual(["min-w-40"]);
  });

  it("exposes variant and size as hooks on the root and its tabs", () => {
    render(<Example variant="pill" size="lg" />);
    const tab = screen.getByRole("tab", { name: "One" });
    expect(tab.dataset["variant"]).toBe("pill");
    expect(tab.dataset["size"]).toBe("lg");
  });
});

describe("keyboard", () => {
  it("moves focus between tabs with the arrow keys and selects with Enter", async () => {
    render(<Example />);
    screen.getByRole("tab", { name: "One" }).focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(screen.getByRole("tab", { name: "Two" }));
    await userEvent.keyboard("{Enter}");
    expect(screen.getByText("Panel two")).toBeTruthy();
  });

  it("jumps to the first and last enabled tab with Home and End", async () => {
    render(<Example />);
    screen.getByRole("tab", { name: "One" }).focus();
    await userEvent.keyboard("{End}");
    expect(document.activeElement).toBe(screen.getByRole("tab", { name: "Four" }));
    await userEvent.keyboard("{Home}");
    expect(document.activeElement).toBe(screen.getByRole("tab", { name: "One" }));
  });

  it("uses the up and down arrows when vertical", async () => {
    render(<Example orientation="vertical" />);
    screen.getByRole("tab", { name: "One" }).focus();
    await userEvent.keyboard("{ArrowDown}");
    expect(document.activeElement).toBe(screen.getByRole("tab", { name: "Two" }));
  });

  it("lets focus reach a disabled tab but never selects it", async () => {
    render(<Example defaultValue="two" />);
    screen.getByRole("tab", { name: "Two" }).focus();
    await userEvent.keyboard("{ArrowRight}{Enter}");
    expect(screen.getByRole("tab", { name: "Two" }).getAttribute("aria-selected")).toBe("true");
    expect(screen.getByRole("tab", { name: "Three" }).getAttribute("aria-selected")).toBe("false");
  });

  // jsdom has no layout or scrollIntoView, and matches :focus-visible only after the Tab key, so this
  // reads which tab the list asks to scroll to; apps/playground/e2e/tabs-focus.spec.ts walks the arrows.
  it("scrolls to the tab that takes keyboard focus and still runs the caller's onFocus", async () => {
    const scrolledTo: Array<string | null> = [];
    Element.prototype.scrollIntoView = function (this: Element) {
      scrolledTo.push(this.textContent);
    };
    try {
      const onFocus = vi.fn();
      render(
        <Tabs defaultValue="one">
          <TabsList aria-label="Sections" onFocus={onFocus}>
            <TabsTab value="one">One</TabsTab>
            <TabsTab value="two">Two</TabsTab>
          </TabsList>
        </Tabs>,
      );
      await userEvent.tab();
      expect(scrolledTo).toEqual(["One"]);
      expect(onFocus).toHaveBeenCalledTimes(1);
    } finally {
      Reflect.deleteProperty(Element.prototype, "scrollIntoView");
    }
  });

  it("keeps only the selected tab in the tab order", () => {
    render(<Example />);
    expect(screen.getByRole("tab", { name: "One" }).tabIndex).toBe(0);
    expect(screen.getByRole("tab", { name: "Two" }).tabIndex).toBe(-1);
  });
});

describe("axe", () => {
  it("has no violations in the line, pill and vertical forms", async () => {
    const { container } = render(
      <>
        <Example />
        <Example variant="pill" />
        <Example orientation="vertical" />
      </>,
    );
    expect(await axeViolations(container)).toEqual([]);
  });

  it("flags a tab without a name, proving the check can fail", async () => {
    const { container } = render(
      <Tabs defaultValue="a">
        <TabsList aria-label="Sections">
          <TabsTab value="a" />
        </TabsList>
        <TabsPanel value="a">Panel</TabsPanel>
      </Tabs>,
    );
    expect((await axeViolations(container)).join()).toContain("aria-");
  });
});

// The More menu is the "Tabs gain a More menu holding the tabs that do not fit, with their count (More 2)" ask.
// jsdom has no layout, so each tab is given a width of 100 px, the More button 80 px and the room a width.
describe("more menu", () => {
  let room = 350;
  const resizers = new Set<() => void>();
  const original = {
    offsetWidth: Object.getOwnPropertyDescriptor(HTMLElement.prototype, "offsetWidth"),
    clientWidth: Object.getOwnPropertyDescriptor(Element.prototype, "clientWidth"),
    observer: globalThis.ResizeObserver,
  };

  beforeEach(() => {
    room = 350;
    Object.defineProperty(HTMLElement.prototype, "offsetWidth", {
      configurable: true,
      get(this: HTMLElement) {
        return this.getAttribute("data-slot") === "tabs-more" ? 80 : 100;
      },
    });
    Object.defineProperty(Element.prototype, "clientWidth", {
      configurable: true,
      get: () => room,
    });
    globalThis.ResizeObserver = class {
      private notify: () => void;
      constructor(callback: () => void) {
        this.notify = callback;
      }
      observe() {
        resizers.add(this.notify);
      }
      disconnect() {
        resizers.delete(this.notify);
      }
      unobserve() {}
    } as unknown as typeof ResizeObserver;
  });

  afterEach(() => {
    if (original.offsetWidth)
      Object.defineProperty(HTMLElement.prototype, "offsetWidth", original.offsetWidth);
    if (original.clientWidth)
      Object.defineProperty(Element.prototype, "clientWidth", original.clientWidth);
    globalThis.ResizeObserver = original.observer;
    resizers.clear();
  });

  function Many(props: Omit<TabsProps, "children">) {
    return (
      <Tabs defaultValue="one" {...props}>
        <TabsList aria-label="Sections" more>
          {["one", "two", "three", "four", "five"].map((v) => (
            <TabsTab key={v} value={v}>
              {v[0]!.toUpperCase() + v.slice(1)}
            </TabsTab>
          ))}
        </TabsList>
        {["one", "two", "three", "four", "five"].map((v) => (
          <TabsPanel key={v} value={v}>
            Panel {v}
          </TabsPanel>
        ))}
      </Tabs>
    );
  }

  it("keeps the tabs that fit and counts the rest on the More button", () => {
    render(<Many />);
    expect(screen.getAllByRole("tab").map((t) => t.textContent)).toEqual(["One", "Two"]);
    expect(screen.getByRole("button", { name: "More 3" })).toBeTruthy();
  });

  it("shows no More button when every tab fits", () => {
    room = 600;
    render(<Many />);
    expect(screen.getAllByRole("tab")).toHaveLength(5);
    expect(screen.queryByRole("button", { name: /More/ })).toBeNull();
  });

  it("lists the folded tabs in the menu and selects one from it, keeping it in the list", async () => {
    const onValueChange = vi.fn();
    render(<Many onValueChange={onValueChange} />);
    await userEvent.click(screen.getByRole("button", { name: "More 3" }));
    await screen.findByRole("menu");
    expect(screen.getAllByRole("menuitem").map((i) => i.textContent)).toEqual([
      "Three",
      "Four",
      "Five",
    ]);
    await userEvent.click(screen.getByRole("menuitem", { name: "Four" }));
    expect(onValueChange).toHaveBeenCalledWith("four");
    expect(screen.getByText("Panel four")).toBeTruthy();
    const tabs = screen.getAllByRole("tab");
    expect(tabs.map((t) => t.textContent)).toEqual(["One", "Four"]);
    expect(screen.getByRole("tab", { name: "Four" }).getAttribute("aria-selected")).toBe("true");
    expect(screen.getByRole("button", { name: "More 3" })).toBeTruthy();
  });

  it("keeps a selected tab in the list even when it would not fit", () => {
    render(<Many defaultValue="five" />);
    expect(screen.getAllByRole("tab").map((t) => t.textContent)).toEqual(["One", "Five"]);
  });

  // Alone in the list, the long tab gets what is left beside the More button unless it may not shrink,
  // as in a browser's flex row. Taken for the width it asks for, that would make room for Billing
  // again, and the list would fold and unfold without end.
  it("folds by a shortened tab's own width, so the list settles", () => {
    room = 230;
    Object.defineProperty(HTMLElement.prototype, "offsetWidth", {
      configurable: true,
      get(this: HTMLElement) {
        if (this.getAttribute("data-slot") === "tabs-more") return 80;
        if (this.textContent !== "Integrations and webhooks") return 60;
        const shortened = screen.getAllByRole("tab").length === 1 && this.style.flexShrink !== "0";
        return shortened ? 150 : 190;
      },
    });
    render(
      <Tabs defaultValue="integrations">
        <TabsList aria-label="Sections" more>
          <TabsTab value="integrations">Integrations and webhooks</TabsTab>
          <TabsTab value="billing">Billing</TabsTab>
        </TabsList>
      </Tabs>,
    );
    for (const pass of ["first", "second"]) {
      act(() => {
        for (const notify of resizers) notify();
      });
      const tabs = screen.getAllByRole("tab").map((tab) => tab.textContent);
      expect(tabs, `${pass} pass`).toEqual(["Integrations and webhooks"]);
    }
    expect(screen.getByRole("button", { name: "More 1" })).toBeTruthy();
  });

  it("fits the tabs again when the More button itself gets wider", () => {
    Object.defineProperty(HTMLElement.prototype, "offsetWidth", {
      configurable: true,
      get(this: HTMLElement) {
        if (this.getAttribute("data-slot") !== "tabs-more") return 100;
        return this.textContent?.startsWith("Weitere Bereiche") ? 160 : 80;
      },
    });
    const list = (moreLabel: string) => (
      <Tabs defaultValue="one">
        <TabsList aria-label="Sections" more moreLabel={moreLabel}>
          <TabsTab value="one">One</TabsTab>
          <TabsTab value="two">Two</TabsTab>
          <TabsTab value="three">Three</TabsTab>
          <TabsTab value="four">Four</TabsTab>
        </TabsList>
      </Tabs>
    );
    const { rerender } = render(list("More"));
    expect(screen.getAllByRole("tab").map((t) => t.textContent)).toEqual(["One", "Two"]);
    rerender(list("Weitere Bereiche"));
    expect(screen.getAllByRole("tab").map((t) => t.textContent)).toEqual(["One"]);
  });

  it("shortens only the text of the tab left beside More, not a count or an icon in its label", () => {
    room = 150;
    const planned = 3;
    render(
      <Tabs defaultValue="planned">
        <TabsList aria-label="Stages" more>
          <TabsTab value="planned">
            <svg data-testid="icon" /> Planned for {planned} teams <b data-testid="count">12</b>
          </TabsTab>
          <TabsTab value="shipped">Shipped</TabsTab>
        </TabsList>
      </Tabs>,
    );
    const tab = screen.getByRole("tab");
    const shortened = tab.querySelectorAll('[data-slot="tabs-tab-text"]');
    expect([...shortened].map((text) => text.textContent)).toEqual([" Planned for 3 teams "]);
    expect(screen.getByTestId("icon").parentElement).toBe(tab);
    expect(screen.getByTestId("count").parentElement).toBe(tab);
  });

  it("does not select a disabled folded tab", async () => {
    render(
      <Tabs defaultValue="one">
        <TabsList aria-label="Sections" more>
          <TabsTab value="one">One</TabsTab>
          <TabsTab value="two">Two</TabsTab>
          <TabsTab value="three" disabled>
            Three
          </TabsTab>
          <TabsTab value="four">Four</TabsTab>
        </TabsList>
        <TabsPanel value="one">Panel one</TabsPanel>
        <TabsPanel value="three">Panel three</TabsPanel>
      </Tabs>,
    );
    room = 350;
    await userEvent.click(screen.getByRole("button", { name: "More 2" }));
    const item = await screen.findByRole("menuitem", { name: "Three" });
    expect(item.getAttribute("aria-disabled")).toBe("true");
    await userEvent.click(item);
    expect(screen.getByRole("tab", { name: "One" }).getAttribute("aria-selected")).toBe("true");
  });

  it("opens the menu with the keyboard and moves through it with the arrow keys", async () => {
    render(<Many />);
    screen.getByRole("button", { name: "More 3" }).focus();
    await userEvent.keyboard("{Enter}");
    await screen.findByRole("menu");
    await userEvent.keyboard("{ArrowDown}{Enter}");
    const picked = await screen.findByRole("tab", { name: "Four" });
    expect(picked.getAttribute("aria-selected")).toBe("true");
  });

  it("fits again when the room grows", () => {
    render(<Many />);
    room = 600;
    act(() => {
      for (const notify of resizers) notify();
    });
    expect(screen.getAllByRole("tab")).toHaveLength(5);
    expect(screen.queryByRole("button", { name: /More/ })).toBeNull();
  });

  it("shows a folded tab's new count in the menu, in its own place", async () => {
    const strip = (plannedCount: number) => (
      <Tabs defaultValue="one">
        <TabsList aria-label="Stages" more>
          <TabsTab value="one">One</TabsTab>
          <TabsTab value="two">Two</TabsTab>
          <TabsTab value="planned">
            Planned <span>{plannedCount}</span>
          </TabsTab>
          <TabsTab value="shipped">
            Shipped <span>4</span>
          </TabsTab>
        </TabsList>
      </Tabs>
    );
    const { rerender } = render(strip(1));
    rerender(strip(2));
    await userEvent.click(screen.getByRole("button", { name: "More 2" }));
    await screen.findByRole("menu");
    expect(screen.getAllByRole("menuitem").map((item) => item.textContent)).toEqual([
      "Planned 2",
      "Shipped 4",
    ]);
  });

  it("settles when two lists hold the same tabs with elements in their labels", () => {
    const list = (name: string) => (
      <TabsList aria-label={name} more>
        <TabsTab value="one">
          One <span>1</span>
        </TabsTab>
      </TabsList>
    );
    render(
      <Tabs defaultValue="one">
        {list("Top")}
        {list("Bottom")}
      </Tabs>,
    );
    expect(screen.getAllByRole("tab", { name: "One 1" })).toHaveLength(2);
  });

  // The contract's Portals row: a theme set on part of a page reaches an overlay through container.
  it("opens the More menu inside the container, within its theme", async () => {
    function Themed() {
      const section = useRef<HTMLElement>(null);
      return (
        <section ref={section} data-theme="dark">
          <Tabs defaultValue="one">
            <TabsList aria-label="Sections" more container={section}>
              {["one", "two", "three", "four", "five"].map((v) => (
                <TabsTab key={v} value={v}>
                  {v}
                </TabsTab>
              ))}
            </TabsList>
          </Tabs>
        </section>
      );
    }
    render(<Themed />);
    await userEvent.click(screen.getByRole("button", { name: "More 3" }));
    const menu = await screen.findByRole("menu");
    expect(menu.closest("[data-theme]")?.getAttribute("data-theme")).toBe("dark");
  });

  it("uses another word for More", () => {
    render(
      <Tabs defaultValue="one">
        <TabsList aria-label="Sections" more moreLabel="Meer">
          {["one", "two", "three", "four"].map((v) => (
            <TabsTab key={v} value={v}>
              {v}
            </TabsTab>
          ))}
        </TabsList>
      </Tabs>,
    );
    expect(screen.getByRole("button", { name: /^Meer \d$/ })).toBeTruthy();
  });

  it("has no axe violations with the menu closed and open", async () => {
    const { container } = render(<Many />);
    expect(await axeViolations(container)).toEqual([]);
    await userEvent.click(screen.getByRole("button", { name: "More 3" }));
    await screen.findByRole("menu");
    expect(await axeViolations(document.body)).toEqual([]);
  });
});
