import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { axeViolations, describeContract } from "../../contract/harness";
import { Timeline, TimelineItem } from "./timeline";

describeContract({
  slot: "timeline",
  render: (props) => (
    <Timeline {...props}>
      <TimelineItem title="Paid in full" time="Today, 14:20" />
    </Timeline>
  ),
});

describe("interaction", () => {
  // The plan's ask: events with a time and a state dot.
  it("renders events in order as an ordered list, each with its title and time", () => {
    render(
      <Timeline aria-label="History">
        <TimelineItem tone="success" title="Paid in full" time="Today, 14:20" />
        <TimelineItem title="Invoice sent to Acme" time="9 Dec, 16:45" />
      </Timeline>,
    );
    const list = screen.getByRole("list", { name: "History" });
    expect(list.tagName).toBe("OL");
    expect([...list.querySelectorAll("li")].map((item) => item.textContent)).toEqual([
      "Paid in fullToday, 14:20",
      "Invoice sent to Acme9 Dec, 16:45",
    ]);
  });

  it("puts the time in a time element with its machine-readable form", () => {
    const { container } = render(
      <Timeline>
        <TimelineItem title="Reminder sent" time="19 Dec, 09:00" dateTime="2026-12-19T09:00" />
      </Timeline>,
    );
    const time = container.querySelector("time");
    expect(time?.textContent).toBe("19 Dec, 09:00");
    expect(time?.getAttribute("datetime")).toBe("2026-12-19T09:00");
  });

  it("colours the dot by tone and hides it from assistive technology", () => {
    const { container } = render(
      <Timeline>
        <TimelineItem tone="danger" title="Payment failed" />
      </Timeline>,
    );
    const dot = container.querySelector('[data-slot="timeline-dot"]');
    expect(dot?.className).toContain("bg-(--merino-danger-mark,var(--merino-danger))");
    expect(dot?.closest('[aria-hidden="true"]')).not.toBeNull();
    expect(container.querySelector('[data-slot="timeline-item"]')?.getAttribute("data-tone")).toBe(
      "danger",
    );
  });

  it("shows a body only when the event has one", () => {
    const { container } = render(
      <Timeline>
        <TimelineItem title="Reminder sent">Acme Studio opened it.</TimelineItem>
        <TimelineItem title="Invoice sent" />
      </Timeline>,
    );
    const bodies = container.querySelectorAll('[data-slot="timeline-body"]');
    expect(bodies).toHaveLength(1);
    expect(bodies[0]?.textContent).toBe("Acme Studio opened it.");
  });
});

describe("keyboard", () => {
  it("adds no tab stops; only links inside events take focus", async () => {
    render(
      <Timeline>
        <TimelineItem title="Paid in full" time="Today" />
        <TimelineItem title="Invoice sent">
          <a href="#pdf">INV-0142.pdf</a>
        </TimelineItem>
      </Timeline>,
    );
    await userEvent.tab();
    expect(document.activeElement).toBe(screen.getByRole("link"));
    await userEvent.tab();
    expect(document.activeElement).toBe(document.body);
  });
});

describe("axe", () => {
  it("has no violations in every tone", async () => {
    const { container } = render(
      <Timeline aria-label="History">
        {(["neutral", "accent", "success", "warning", "danger"] as const).map((tone) => (
          <TimelineItem key={tone} tone={tone} title={`Event ${tone}`} time="Today" />
        ))}
      </Timeline>,
    );
    expect(await axeViolations(container)).toEqual([]);
  });

  it("flags a bare div inside the ordered list, proving the check can fail", async () => {
    const { container } = render(
      <Timeline>
        <div>Paid in full</div>
      </Timeline>,
    );
    expect((await axeViolations(container)).join()).toContain("list");
  });
});
