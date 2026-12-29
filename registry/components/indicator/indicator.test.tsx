import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { axeViolations, describeContract } from "../../contract/harness";
import { Indicator } from "./indicator";

describeContract({
  slot: "indicator",
  render: (props) => (
    <Indicator count={3} label="3 unread" {...props}>
      <button type="button">Inbox</button>
    </Indicator>
  ),
});

const badge = (container: HTMLElement) =>
  container.querySelector<HTMLElement>('[data-slot="indicator-badge"]');

describe("interaction", () => {
  // The plan's ask: text for screen readers, such as "3 unread", heard with the control it sits on.
  it("describes the control it sits on with the label", () => {
    render(
      <Indicator count={3} label="3 unread">
        <button type="button">Inbox</button>
      </Indicator>,
    );
    const button = screen.getByRole("button", { name: "Inbox" });
    const id = button.getAttribute("aria-describedby") ?? "";
    expect(document.getElementById(id)?.textContent).toBe("3 unread");
  });

  it("keeps a description the control already had", () => {
    render(
      <>
        <span id="hint">Opens your messages</span>
        <Indicator count={3} label="3 unread">
          <button type="button" aria-describedby="hint">
            Inbox
          </button>
        </Indicator>
      </>,
    );
    const ids = screen.getByRole("button").getAttribute("aria-describedby")?.split(" ") ?? [];
    expect(ids).toHaveLength(2);
    expect(ids[0]).toBe("hint");
  });

  it("hides the drawn count from assistive technology, since the label says it", () => {
    const { container } = render(
      <Indicator count={12} label="12 unread">
        <span>Inbox</span>
      </Indicator>,
    );
    expect(badge(container)?.textContent).toBe("12");
    expect(badge(container)?.closest('[aria-hidden="true"]')).not.toBeNull();
  });

  it("shows a dot when no count is given", () => {
    const { container } = render(
      <Indicator label="New notifications">
        <span>Bell</span>
      </Indicator>,
    );
    expect(badge(container)?.dataset["kind"]).toBe("dot");
    expect(badge(container)?.textContent).toBe("");
  });

  it("caps a large count at max with a plus", () => {
    const { container } = render(
      <Indicator count={240} max={99} label="240 waiting">
        <span>Queue</span>
      </Indicator>,
    );
    expect(badge(container)?.textContent).toBe("99+");
  });

  it("hides itself and its label at zero unless showZero is set", () => {
    const { container, rerender } = render(
      <Indicator count={0} label="0 unread">
        <button type="button">Inbox</button>
      </Indicator>,
    );
    expect(badge(container)).toBeNull();
    expect(screen.getByRole("button").hasAttribute("aria-describedby")).toBe(false);
    rerender(
      <Indicator count={0} showZero label="0 unread">
        <button type="button">Inbox</button>
      </Indicator>,
    );
    expect(badge(container)?.textContent).toBe("0");
  });
});

describe("keyboard", () => {
  it("adds no tab stop of its own; focus goes to the control it sits on", async () => {
    render(
      <Indicator count={3} label="3 unread">
        <button type="button">Inbox</button>
      </Indicator>,
    );
    await userEvent.tab();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Inbox" }));
    await userEvent.tab();
    expect(document.activeElement).toBe(document.body);
  });
});

describe("axe", () => {
  it("has no violations as a count, a dot and a capped count", async () => {
    const { container } = render(
      <div>
        <Indicator count={3} label="3 unread" tone="danger">
          <button type="button">Inbox</button>
        </Indicator>
        <Indicator label="New notifications">
          <button type="button">Notifications</button>
        </Indicator>
        <Indicator count={240} label="240 waiting" tone="neutral" placement="bottom-start">
          <span>Queue</span>
        </Indicator>
      </div>,
    );
    expect(await axeViolations(container)).toEqual([]);
  });

  it("flags an unnamed image the indicator sits on, proving the check can fail", async () => {
    const { container } = render(
      <Indicator count={3} label="3 unread">
        <span role="img" />
      </Indicator>,
    );
    expect((await axeViolations(container)).join()).toContain("role-img-alt");
  });
});
