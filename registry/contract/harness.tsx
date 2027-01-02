import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axe from "axe-core";
import { createRef, useRef, type ReactElement, type RefObject } from "react";
import { describe, expect, it } from "vitest";

export interface ContractTarget {
  /** The value of the root element's data-slot. */
  slot: string;
  /** Renders the item once with the given extra props, in its default state. */
  render: (props: Record<string, unknown>) => ReactElement;
  /** Finds the element that carries the data-slot and receives ref, className and style. */
  root?: (container: HTMLElement) => HTMLElement | null;
  /** Where other attributes land when it is not the root: the element a person interacts with. */
  passthrough?: (container: HTMLElement) => HTMLElement | null;
  /** The element used by `render`: false when the item is not a single element, such as a dialog. */
  composable?: boolean;
}

const defaultRoot = (slot: string) => (container: HTMLElement) =>
  container.querySelector<HTMLElement>(`[data-slot="${slot}"]`);

/** The contract every component follows, one test per rule. Items add their own behaviour tests. */
export function describeContract(target: ContractTarget): void {
  const find = target.root ?? defaultRoot(target.slot);

  describe("contract", () => {
    it("exposes its root through the ref prop and the data-slot hook", () => {
      const ref = createRef<HTMLElement>();
      const { container } = render(target.render({ ref }));
      const root = find(container);
      expect(root).not.toBeNull();
      expect(ref.current).toBe(root);
      expect(root?.getAttribute("data-slot")).toBe(target.slot);
    });

    it("merges a caller className after its own and resolves Tailwind conflicts in the caller's favour", () => {
      const { container } = render(target.render({ className: "caller-class bg-surface-sunken" }));
      const classes = (find(container)?.getAttribute("class") ?? "").split(/\s+/);
      expect(classes).toContain("caller-class");
      expect(classes).toContain("bg-surface-sunken");
      expect(classes.filter((c) => /^bg-/.test(c))).toEqual(["bg-surface-sunken"]);
      expect(classes.length).toBeGreaterThan(2);
    });

    it("applies a caller style", () => {
      const { container } = render(target.render({ style: { marginInlineStart: "7px" } }));
      expect(find(container)?.style.marginInlineStart).toBe("7px");
    });

    it("passes other attributes through to the element a person interacts with", () => {
      const { container } = render(target.render({ "data-probe": "kept" }));
      const receiver = (target.passthrough ?? find)(container);
      expect(receiver?.getAttribute("data-probe")).toBe("kept");
    });

    if (target.composable !== false) {
      it("composes onto another element through the render prop, keeping its hooks", () => {
        const { container } = render(
          target.render({ render: <a href="/somewhere" data-custom="yes" /> }),
        );
        const root = find(container);
        expect(root?.tagName).toBe("A");
        expect(root?.getAttribute("data-custom")).toBe("yes");
        expect(root?.getAttribute("data-slot")).toBe(target.slot);
      });
    }
  });
}

/**
 * Renders an item inside a dark section of the page and hands it that section to use as `container`.
 * Intent (the contract's Portals row): a theme set on part of a page reaches the overlays opened there.
 */
export function renderInDark(
  item: (container: RefObject<HTMLElement | null>) => ReactElement,
): void {
  function DarkSection() {
    const section = useRef<HTMLElement>(null);
    return (
      <section ref={section} data-theme="dark">
        {item(section)}
      </section>
    );
  }
  render(<DarkSection />);
}

/** The theme an overlay takes: tokens come from the closest element that sets `data-theme`. */
export function themeOf(overlay: HTMLElement): string | undefined {
  return overlay.closest<HTMLElement>("[data-theme]")?.dataset["theme"];
}

/** Runs axe on the DOM an item renders. jsdom cannot compute colour, so contrast is gated elsewhere. */
export async function axeViolations(container: HTMLElement): Promise<string[]> {
  const results = await axe.run(container, {
    rules: { "color-contrast": { enabled: false }, region: { enabled: false } },
  });
  return results.violations.map(
    (v) => `${v.id}: ${v.help} (${v.nodes.map((n) => n.html).join(" | ")})`,
  );
}

interface HandOverTarget {
  /**
   * One popup shared by "First", which stands on solid, and "Second", on dense glass, plus an
   * unrelated popup opened by "Other". Without `second` that control is gone and its region stays.
   */
  render: (second: boolean) => ReactElement;
  delay: string;
  role: "tooltip" | "dialog" | "menu";
  positioner: string;
  open: (control: HTMLElement) => Promise<void>;
  close: (control: HTMLElement) => Promise<void>;
}

export function describeHandOver(target: HandOverTarget): void {
  describe(`surface, opening after ${target.delay} delay`, () => {
    it("follows the control that holds it, strength included, and keeps that while leaving", async () => {
      render(target.render(true));
      const control = (name: string) => screen.getByRole("button", { name });
      await target.open(control("First"));
      const popup = await screen.findByRole(target.role);
      const positioner = popup.closest(`[data-slot="${target.positioner}"]`)!;
      const scope = () => [
        positioner.getAttribute("data-surface"),
        positioner.getAttribute("data-glass"),
      ];
      // No attribute: what a popup in <body> has anyway is solid at the default strength.
      expect(scope()).toEqual([null, null]);
      // An exit that never ends, so the popup can be read while it is leaving.
      const animations = Object.getOwnPropertyDescriptor(Element.prototype, "getAnimations");
      Object.defineProperty(Element.prototype, "getAnimations", {
        configurable: true,
        value: () => [{ finished: new Promise(() => {}) }],
      });
      try {
        await target.open(control("Second"));
        await waitFor(() => expect(scope()).toEqual(["glass", "dense"]));
        expect(screen.getByRole(target.role)).toBe(popup);
        await target.close(control("Second"));
        await waitFor(() => expect(popup.hasAttribute("data-ending-style")).toBe(true));
        expect(scope()).toEqual(["glass", "dense"]);
        // A popup of another root opening must not make the leaving one read its opener again.
        control("Second").parentElement!.setAttribute("data-glass", "clear");
        await target.open(control("Other"));
        await waitFor(() => expect(screen.getAllByRole(target.role)).toHaveLength(2));
        expect(scope()).toEqual(["glass", "dense"]);
      } finally {
        if (animations) Object.defineProperty(Element.prototype, "getAnimations", animations);
        else delete (Element.prototype as { getAnimations?: unknown }).getAnimations;
      }
    });

    it("keeps what it has, open and leaving, when the control that holds it is removed", async () => {
      const { rerender } = render(target.render(true));
      const control = (name: string) => screen.getByRole("button", { name });
      await target.open(control("First"));
      const popup = await screen.findByRole(target.role);
      const positioner = popup.closest(`[data-slot="${target.positioner}"]`)!;
      const scope = () => [
        positioner.getAttribute("data-surface"),
        positioner.getAttribute("data-glass"),
      ];
      await target.open(control("Second"));
      await waitFor(() => expect(scope()).toEqual(["glass", "dense"]));
      const animations = Object.getOwnPropertyDescriptor(Element.prototype, "getAnimations");
      Object.defineProperty(Element.prototype, "getAnimations", {
        configurable: true,
        value: () => [{ finished: new Promise(() => {}) }],
      });
      try {
        rerender(target.render(false));
        expect(scope()).toEqual(["glass", "dense"]);
        await userEvent.keyboard("{Escape}");
        await waitFor(() => expect(popup.hasAttribute("data-ending-style")).toBe(true));
        expect(scope()).toEqual(["glass", "dense"]);
      } finally {
        if (animations) Object.defineProperty(Element.prototype, "getAnimations", animations);
        else delete (Element.prototype as { getAnimations?: unknown }).getAnimations;
      }
    });
  });
}
