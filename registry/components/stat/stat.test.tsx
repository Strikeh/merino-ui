import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { axeViolations, describeContract, renderInDark, themeOf } from "../../contract/harness";
import { Example as LiveCount } from "./live-count.example";
import { StatGroup, StatItem } from "./stat";

// Intent (parity round 1 batch): a stat shows a label, a value, an optional change with a
// direction and a tone that can say a rise is bad, an optional comparison note, an optional
// definition behind an info button and a loading state; StatGroup lines several up as a list.

describeContract({
  slot: "stat",
  render: (props) => <StatItem label="Revenue" value="EUR 48,200" {...props} />,
});

describeContract({
  slot: "stat-group",
  render: (props) => (
    <StatGroup label="This month" {...props}>
      <StatItem label="Revenue" value="EUR 48,200" />
    </StatGroup>
  ),
});

const changeOf = (container: HTMLElement) =>
  container.querySelector<HTMLElement>('[data-slot="stat-change"]');

describe("interaction", () => {
  it("shows the label, value, suffix, change and comparison note", () => {
    const { container } = render(
      <StatItem
        label="Active seats"
        value="312"
        suffix="of 400"
        change="+18"
        note="since 1 March"
      />,
    );
    expect(screen.getByText("Active seats")).toBeTruthy();
    expect(screen.getByText("312")).toBeTruthy();
    expect(screen.getByText("of 400")).toBeTruthy();
    expect(changeOf(container)?.textContent).toBe("Up +18");
    expect(screen.getByText("since 1 March")).toBeTruthy();
  });

  it("reads the direction from the sign of the change and colours it to match", () => {
    const { container } = render(
      <>
        <StatItem label="Revenue" value="EUR 48,200" change="+12.4%" />
        <StatItem label="Orders" value="1,284" change="-3.2%" />
        <StatItem label="Average deal" value="EUR 1,140" change={"−2.3%"} />
        <StatItem label="Seats" value="212" change="0%" />
      </>,
    );
    const changes = [...container.querySelectorAll<HTMLElement>('[data-slot="stat-change"]')];
    expect(changes.map((c) => [c.dataset["direction"], c.dataset["tone"], c.textContent])).toEqual([
      ["up", "success", "Up +12.4%"],
      ["down", "danger", "Down -3.2%"],
      ["down", "danger", "Down −2.3%"],
      ["flat", "neutral", "No change 0%"],
    ]);
  });

  it("draws a rise as bad news when the tone says so, and keeps it pointing up", () => {
    const { container } = render(
      <StatItem label="Churn" value="2.1%" change="+0.6%" changeTone="danger" />,
    );
    const change = changeOf(container);
    expect(change?.dataset["direction"]).toBe("up");
    expect(change?.dataset["tone"]).toBe("danger");
    expect(change?.textContent).toBe("Up +0.6%");
  });

  it("takes an explicit direction for a change written without a sign", () => {
    const { container } = render(
      <StatItem label="Response time" value="1 h 42 min" change="12 min faster" direction="down" />,
    );
    expect(changeOf(container)?.dataset["direction"]).toBe("down");
    expect(changeOf(container)?.dataset["tone"]).toBe("danger");
  });

  it("names the info button after the label and describes it with the definition while open", async () => {
    render(
      <StatItem
        label="Revenue"
        value="EUR 48,200"
        definition="Paid invoices this month, after refunds and before tax."
      />,
    );
    const button = screen.getByRole("button", { name: "Definition of Revenue" });
    await userEvent.tab();
    expect(document.activeElement).toBe(button);
    const tip = await screen.findByRole("tooltip");
    expect(tip.textContent).toBe("Paid invoices this month, after refunds and before tax.");
    expect(button.getAttribute("aria-describedby")).toBe(tip.id);
  });

  it("keeps the label and hides the figures while loading, then shows them", () => {
    const { container, rerender } = render(
      <StatItem label="Revenue" value="EUR 48,200" change="+12.4%" loading />,
    );
    const root = container.querySelector<HTMLElement>('[data-slot="stat"]');
    expect(root?.getAttribute("aria-busy")).toBe("true");
    expect(root?.dataset["state"]).toBe("loading");
    expect(screen.getByText("Revenue")).toBeTruthy();
    expect(screen.queryByText("EUR 48,200")).toBeNull();
    expect(changeOf(container)).toBeNull();
    expect(container.querySelectorAll('[data-slot="skeleton"]')).toHaveLength(2);

    rerender(<StatItem label="Revenue" value="EUR 48,200" change="+12.4%" />);
    expect(root?.hasAttribute("aria-busy")).toBe(false);
    expect(root?.dataset["state"]).toBe("ready");
    expect(screen.getByText("EUR 48,200")).toBeTruthy();
    expect(container.querySelectorAll('[data-slot="skeleton"]')).toHaveLength(0);
  });

  it("uses a raised card when asked", () => {
    const { container } = render(<StatItem variant="raised" label="Revenue" value="EUR 48,200" />);
    const root = container.querySelector<HTMLElement>('[data-slot="stat"]');
    expect(root?.dataset["variant"]).toBe("raised");
    expect(root?.className.split(/\s+/)).toContain("shadow-ui-md");
  });

  it("groups stats in a named list, one item each, drawing the frame on the group alone", () => {
    render(
      <StatGroup label="This month" variant="outline">
        <StatItem label="Revenue" value="EUR 48,200" variant="raised" />
        <StatItem label="Churn" value="2.1%" />
        <StatItem label="Active seats" value="312" />
      </StatGroup>,
    );
    const list = screen.getByRole("list", { name: "This month" });
    const items = within(list).queryAllByRole("listitem");
    expect(
      items.map((item) => item.querySelector("[data-slot='stat-label']")?.textContent),
    ).toEqual(["Revenue", "Churn", "Active seats"]);
    expect(
      items.map(
        (item) => item.querySelector<HTMLElement>('[data-slot="stat"]')?.dataset["variant"],
      ),
    ).toEqual(["plain", "plain", "plain"]);
  });

  it("loads every stat of a loading group unless a stat says otherwise", () => {
    const { container } = render(
      <StatGroup label="This month" loading>
        <StatItem label="Revenue" value="EUR 48,200" />
        <StatItem label="Churn" value="2.1%" loading={false} />
      </StatGroup>,
    );
    expect(container.querySelector('[data-slot="stat-group"]')?.getAttribute("aria-busy")).toBe(
      "true",
    );
    const states = [...container.querySelectorAll<HTMLElement>('[data-slot="stat"]')].map(
      (stat) => stat.dataset["state"],
    );
    expect(states).toEqual(["loading", "ready"]);
    expect(screen.queryByText("EUR 48,200")).toBeNull();
    expect(screen.getByText("2.1%")).toBeTruthy();
  });

  it("shows the definition inside the container, within its theme", async () => {
    renderInDark((container) => (
      <StatItem
        label="Revenue"
        value="EUR 48,200"
        definition="Paid invoices this month."
        container={container}
      />
    ));
    await userEvent.hover(screen.getByRole("button", { name: "Definition of Revenue" }));
    expect(themeOf(await screen.findByRole("tooltip"))).toBe("dark");
  });
});

// Intent (parity round 4 batch): when the value changes after the first render its digits roll
// through the number-tick recipe; the first render and the loading hand-over stay as they are.
// Sample: Active members going from 1,284 to 1,302 with +1.4% on last week. Motion explains and
// never decorates (a settled design principle), so every digit turns the way the whole number moved.
// Whether the roll moves or, with reduced motion, jumps is read in the browser by
// e2e/stat.spec.ts. A reel holds 0 to 9 three times, one line per row, and a digit at rest
// sits in the middle run: digit n rests n + 10 lines up.
describe("rolling figure", () => {
  const columns = (container: HTMLElement) => [
    ...container.querySelectorAll<HTMLElement>('[data-slot="stat-digit"]'),
  ];
  const reels = (container: HTMLElement) =>
    columns(container).map((column) => column.firstElementChild as HTMLElement);
  const digitsOf = (container: HTMLElement) =>
    reels(container).map((reel) => reel.getAttribute("data-digit"));
  const offsetsOf = (container: HTMLElement) =>
    reels(container).map((reel) => reel.style.transform);
  const members = (value: string) => (
    <StatItem label="Active members" value={value} change="+1.4%" note="on last week" />
  );

  it("shows each digit of the first figure at rest, named once as text", () => {
    const { container } = render(members("1,284"));
    expect(digitsOf(container)).toEqual(["1", "2", "8", "4"]);
    expect(offsetsOf(container)).toEqual([
      "translateY(-11lh)",
      "translateY(-12lh)",
      "translateY(-18lh)",
      "translateY(-14lh)",
    ]);
    expect(screen.getByText("1,284")).toBeTruthy();
    expect(container.querySelector('[data-slot="stat-figure"]')?.getAttribute("aria-hidden")).toBe(
      "true",
    );
  });

  it("rolls every changed digit on, in the columns it had, when the figure rises", () => {
    const { container, rerender } = render(members("1,284"));
    const before = columns(container);
    rerender(members("1,302"));
    expect(digitsOf(container)).toEqual(["1", "3", "0", "2"]);
    // 2 rolls on to 3; 8 rolls on past 9 to the 0 in the run below; 4 rolls on past 9 to that run's 2.
    expect(offsetsOf(container)).toEqual([
      "translateY(-11lh)",
      "translateY(-13lh)",
      "translateY(-20lh)",
      "translateY(-22lh)",
    ]);
    expect(columns(container)).toEqual(before);
    expect(screen.getByText("1,302")).toBeTruthy();
    expect(screen.queryByText("1,284")).toBeNull();
  });

  it("rolls every changed digit back when the figure falls", () => {
    const { container, rerender } = render(members("1,300"));
    rerender(members("1,299"));
    // 3 rolls back to 2; each 0 rolls back past itself to the 9 in the run above.
    expect(offsetsOf(container)).toEqual([
      "translateY(-11lh)",
      "translateY(-12lh)",
      "translateY(-9lh)",
      "translateY(-9lh)",
    ]);
  });

  it("returns a reel to the middle run once its roll ends, showing the same digit", () => {
    const { container, rerender } = render(members("1,289"));
    rerender(members("1,290"));
    const ones = reels(container)[3] as HTMLElement;
    expect(ones.style.transform).toBe("translateY(-20lh)");
    fireEvent.transitionEnd(ones);
    expect(ones.style.transform).toBe("translateY(-10lh)");
    expect(ones.getAttribute("data-digit")).toBe("0");
  });

  it("keeps room to roll when a roll never ends, as under reduced motion", () => {
    const { container, rerender } = render(members("1,289"));
    rerender(members("1,290"));
    rerender(members("1,291"));
    // No transition ran, so the ones reel jumps from the 0 below to the middle 0, then rolls on to 1.
    expect(offsetsOf(container)).toEqual([
      "translateY(-11lh)",
      "translateY(-12lh)",
      "translateY(-19lh)",
      "translateY(-11lh)",
    ]);
  });

  it("keeps the old columns when a figure gains a leading digit", () => {
    const { container, rerender } = render(<StatItem label="Seats" value={999} />);
    const before = columns(container);
    rerender(<StatItem label="Seats" value={1000} />);
    expect(digitsOf(container)).toEqual(["1", "0", "0", "0"]);
    // 999 -> 1000 keys columns from the right: the three it had roll on from 9 to 0, the new 1 appears.
    expect(columns(container).slice(1)).toEqual(before);
    expect(offsetsOf(container)).toEqual([
      "translateY(-11lh)",
      "translateY(-20lh)",
      "translateY(-20lh)",
      "translateY(-20lh)",
    ]);
  });

  it("rolls only the digits of a figure with a unit, keeping its text and space in place", () => {
    const { container } = render(<StatItem label="Revenue" value="EUR 48,200" />);
    const parts = [...(container.querySelector('[data-slot="stat-figure"]')?.children ?? [])];
    expect(
      parts.map((part) => [
        part.getAttribute("data-part"),
        part.getAttribute("data-number") ?? part.textContent,
      ]),
    ).toEqual([
      ["text", "EUR"],
      ["space", " "],
      ["number", "48,200"],
    ]);
    expect(digitsOf(container)).toEqual(["4", "8", "2", "0", "0"]);
  });

  it("renders a figure given as an element as it is, with nothing to roll", () => {
    const { container } = render(
      <StatItem label="Revenue" value={<abbr title="Euro 48,200">EUR 48.2k</abbr>} />,
    );
    expect(columns(container)).toEqual([]);
    expect(screen.getByText("EUR 48.2k").tagName).toBe("ABBR");
  });

  it("hands the figure over from loading with every digit at rest", () => {
    const { container, rerender } = render(
      <StatItem label="Active members" value="1,284" loading />,
    );
    expect(columns(container)).toEqual([]);
    rerender(members("1,302"));
    expect(digitsOf(container)).toEqual(["1", "3", "0", "2"]);
    expect(offsetsOf(container)).toEqual([
      "translateY(-11lh)",
      "translateY(-13lh)",
      "translateY(-10lh)",
      "translateY(-12lh)",
    ]);
  });
});

describe("keyboard", () => {
  it("stops only on the info buttons, opening the definition, and Escape closes it", async () => {
    render(
      <>
        <button type="button">Before</button>
        <StatItem label="Churn" value="2.1%" change="+0.6%" />
        <StatItem label="Revenue" value="EUR 48,200" definition="Paid invoices this month." />
        <button type="button">After</button>
      </>,
    );
    screen.getByRole("button", { name: "Before" }).focus();
    await userEvent.tab();
    expect(document.activeElement).toBe(
      screen.getByRole("button", { name: "Definition of Revenue" }),
    );
    expect((await screen.findByRole("tooltip")).textContent).toBe("Paid invoices this month.");
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("tooltip")).toBeNull());
    await userEvent.tab();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "After" }));
  });
});

describe("the example of a count that falls", () => {
  it("takes one off the figure and widens the drop beside it on each press", async () => {
    const { container } = render(<LiveCount />);
    expect(screen.getByText("42")).toBeTruthy();
    expect(changeOf(container)?.textContent).toContain("-2");
    await userEvent.click(screen.getByRole("button", { name: "Close a ticket" }));
    expect(screen.getByText("41")).toBeTruthy();
    expect(changeOf(container)?.textContent).toContain("-3");
  });
});

describe("axe", () => {
  it("has no violations with a change, a definition, a suffix, a raised stat and a loading group", async () => {
    const { container } = render(
      <div>
        <StatGroup label="This month">
          <StatItem
            label="Revenue"
            value="EUR 48,200"
            change="+12.4%"
            note="vs last month"
            definition="Paid invoices this month."
          />
          <StatItem label="Churn" value="2.1%" change="+0.6%" changeTone="danger" />
          <StatItem label="Active seats" value="312" suffix="of 400" />
        </StatGroup>
        <StatGroup label="Last month" loading>
          <StatItem label="Revenue" value="EUR 42,900" />
        </StatGroup>
        <StatItem variant="raised" label="Average deal" value="EUR 1,140" change="-2.3%" />
      </div>,
    );
    expect(await axeViolations(container)).toEqual([]);
  });

  it("flags a stat list item outside its list, proving the check can fail", async () => {
    const { container } = render(
      <li data-slot="stat-group-item">
        <StatItem label="Revenue" value="EUR 48,200" />
      </li>,
    );
    expect((await axeViolations(container)).join()).toContain("listitem");
  });
});
