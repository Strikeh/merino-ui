import { readFileSync } from "node:fs";
import path from "node:path";
import { render, screen } from "@testing-library/react";
import { Activity, useInsertionEffect, useRef, type CSSProperties } from "react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { axeViolations } from "../../contract/harness";
import { animatedProperties, reducedBranches } from "../../contract/motion";
import { Demo } from "./reorder-glide.demo";
import { useReorderGlide } from "./reorder-glide";

const css = readFileSync(path.join(import.meta.dirname, "reorder-glide.css"), "utf8");

/** jsdom has no layout: rows sit 40 px apart in DOM order, in a list that starts at `list.top`. */
function layOutRows(list = { top: 0, shown: true }): typeof list {
  vi.spyOn(HTMLElement.prototype, "offsetTop", "get").mockImplementation(function (
    this: HTMLElement,
  ) {
    if (!list.shown) return 0;
    return list.top + [...(this.parentElement?.children ?? [])].indexOf(this) * 40;
  });
  vi.spyOn(HTMLElement.prototype, "getClientRects").mockImplementation(
    () => (list.shown ? [new DOMRect()] : []) as unknown as DOMRectList,
  );
  return list;
}

afterEach(() => vi.restoreAllMocks());

interface RowsProps {
  order: string[];
  style?: CSSProperties;
  /** The key of a row that asks for full motion. */
  fullMotion?: string;
  /** Runs once React has changed the DOM and before the hook measures the new layout. */
  onCommit?: () => void;
}

function Rows({ order, style, fullMotion, onCommit }: RowsProps) {
  const ref = useRef<HTMLUListElement>(null);
  useInsertionEffect(() => {
    onCommit?.();
  });
  useReorderGlide(ref, order);
  return (
    <ul ref={ref} data-merino-glide>
      {order.map((key) => (
        <li
          key={key}
          data-glide-key={key}
          data-motion={key === fullMotion ? "full" : undefined}
          style={style}
        >
          {key}
        </li>
      ))}
    </ul>
  );
}

/** The transforms a row held while `change` ran, which the hook takes off again before it returns. */
function transformsDuring(row: HTMLElement, change: () => void): string[] {
  const observer = new MutationObserver(() => undefined);
  observer.observe(row, { attributeFilter: ["style"], attributeOldValue: true });
  change();
  const held = observer.takeRecords().map((record) => record.oldValue ?? "");
  observer.disconnect();
  return held;
}

describe("behavior", () => {
  it("moves the rows in the DOM at once and keeps one row per person", async () => {
    render(<Demo />);
    expect(
      screen.getAllByRole("listitem", { hidden: false }).map((row) => row.textContent),
    ).toEqual(["Ada", "Grace", "Linus", "Margaret"]);
    await userEvent.click(screen.getByRole("button", { name: "Reverse order" }));
    expect(
      screen.getAllByRole("listitem", { hidden: false }).map((row) => row.textContent),
    ).toEqual(["Margaret", "Linus", "Grace", "Ada"]);
  });

  it("switches the glide on for a moved row", async () => {
    layOutRows();
    render(<Demo />);
    await userEvent.click(screen.getByRole("button", { name: "Reverse order" }));
    for (const name of ["Ada", "Grace"]) {
      const row = screen.getByText(name);
      expect(row.getAttribute("data-gliding")).toBe("true");
      expect(row.style.transform).toBe("");
    }
  });

  it("starts each moved row at the inverse of its move and keeps the transform it already had", () => {
    layOutRows();
    const style = { transform: "rotate(2deg)" };
    const { rerender } = render(<Rows order={["a", "b", "c"]} style={style} />);
    const a = screen.getByText("a");
    const held = transformsDuring(a, () =>
      rerender(<Rows order={["c", "b", "a"]} style={style} />),
    );
    // a sat at 0 and is now at 80: it starts 80 px above its new place, still rotated.
    expect(held).toContain("transform: translate(0px, -80px) rotate(2deg);");
    expect(a.style.transform).toBe("rotate(2deg)");
    expect(a.getAttribute("data-gliding")).toBe("true");
    // b stays in the middle: it does not glide.
    expect(screen.getByText("b").hasAttribute("data-gliding")).toBe(false);
  });

  it("leaves a move of the whole list since the last order out of the glide", () => {
    const list = layOutRows();
    const { rerender } = render(<Rows order={["a", "b", "c"]} />);
    list.top = 500;
    const held = transformsDuring(screen.getByText("a"), () =>
      rerender(<Rows order={["c", "b", "a"]} />),
    );
    // a stood at 500 and is now at 580.
    expect(held).toContain("transform: translate(0px, -80px);");
    expect(screen.getByText("b").hasAttribute("data-gliding")).toBe(false);
  });

  it("does not glide rows in from nowhere when a hidden list appears in a new order", () => {
    const list = layOutRows({ top: 500, shown: false });
    const { rerender } = render(<Rows order={["a", "b", "c"]} />);
    rerender(<Rows order={["c", "b", "a"]} onCommit={() => void (list.shown = true)} />);
    expect(screen.getByText("a").hasAttribute("data-gliding")).toBe(false);
  });

  it("does not play the last glide again when a hidden list comes back", () => {
    layOutRows();
    // One element for the new order, so hiding and showing the list does not render the hook again.
    const reversed = <Rows order={["c", "b", "a"]} />;
    const { rerender } = render(
      <Activity>
        <Rows order={["a", "b", "c"]} />
      </Activity>,
    );
    rerender(<Activity>{reversed}</Activity>);
    const a = screen.getByText("a");
    expect(a.getAttribute("data-gliding")).toBe("true");
    rerender(<Activity mode="hidden">{reversed}</Activity>);
    const held = transformsDuring(a, () => rerender(<Activity>{reversed}</Activity>));
    expect(held).toEqual([]);
  });

  it("does not glide when the system asks for reduced motion", async () => {
    layOutRows();
    const realMedia: unknown = Reflect.get(window, "matchMedia");
    window.matchMedia = (() => ({ matches: true })) as unknown as typeof window.matchMedia;
    try {
      render(<Demo />);
      await userEvent.click(screen.getByRole("button", { name: "Reverse order" }));
      expect(screen.getByText("Ada").hasAttribute("data-gliding")).toBe(false);
    } finally {
      Reflect.set(window, "matchMedia", realMedia);
    }
  });

  it("decides per moving row, so a full-motion row glides inside a reduced list", () => {
    layOutRows();
    const list = (order: string[]) => (
      <div data-motion="reduced">
        <Rows order={order} fullMotion="a" />
      </div>
    );
    const { rerender } = render(list(["a", "b", "c"]));
    rerender(list(["c", "b", "a"]));
    expect(screen.getByText("a").getAttribute("data-gliding")).toBe("true");
    expect(screen.getByText("c").hasAttribute("data-gliding")).toBe(false);
  });

  it("renders the demo without axe violations", async () => {
    const { container } = render(<Demo />);
    expect(await axeViolations(container)).toEqual([]);
  });
});

describe("reduced motion", () => {
  it("has a branch for the system setting and one for data-motion=reduced", () => {
    expect(reducedBranches(css)).toEqual({ systemSetting: true, attribute: true });
  });

  it("moves only transform", () => {
    expect(animatedProperties(css)).toEqual(["transform"]);
  });
});
