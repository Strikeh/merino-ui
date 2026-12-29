import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { axeViolations, describeContract } from "../../contract/harness";
import { Badge, type BadgeHue, type BadgeStatus, type BadgeTone, type BadgeVariant } from "./badge";

describeContract({
  slot: "badge",
  render: (props) => <Badge {...props}>Active</Badge>,
});

describe("interaction", () => {
  it("shows its text and exposes tone, variant and size as hooks, with the documented defaults", () => {
    render(<Badge>Draft</Badge>);
    const badge = screen.getByText("Draft");
    expect(badge.tagName).toBe("SPAN");
    expect(badge.dataset["tone"]).toBe("neutral");
    expect(badge.dataset["variant"]).toBe("subtle");
    expect(badge.dataset["size"]).toBe("md");
  });

  it("reflects the chosen tone, variant and size", () => {
    render(
      <Badge tone="danger" variant="solid" size="sm">
        Failed
      </Badge>,
    );
    const badge = screen.getByText("Failed");
    expect(badge.dataset["tone"]).toBe("danger");
    expect(badge.dataset["variant"]).toBe("solid");
    expect(badge.dataset["size"]).toBe("sm");
  });

  it("hides the dot and the icon from assistive technology and keeps the text as its name", () => {
    render(
      <Badge dot icon={<svg data-testid="check" />}>
        Verified
      </Badge>,
    );
    const badge = screen.getByText("Verified");
    expect(badge.querySelector('[data-slot="badge-dot"]')?.getAttribute("aria-hidden")).toBe(
      "true",
    );
    expect(badge.querySelector('[data-slot="badge-icon"]')?.getAttribute("aria-hidden")).toBe(
      "true",
    );
    expect(badge.textContent).toBe("Verified");
  });

  it("lets a caller class override the default height", () => {
    render(<Badge className="h-8">Tall</Badge>);
    const classes = screen.getByText("Tall").className.split(/\s+/);
    expect(classes).toContain("h-8");
    expect(classes).not.toContain("h-6");
  });
});

// Intent: the captain's ask, "kan je voor de badges ook verschillende iconen gebruiken ?", with the
// label colours of the variants in their pictures, as approved in the badge plan.
const statusTones: Array<[BadgeStatus, BadgeTone]> = [
  ["draft", "neutral"],
  ["review", "info"],
  ["running", "accent"],
  ["pending", "warning"],
  ["done", "success"],
  ["paused", "neutral"],
  ["attention", "warning"],
  ["failed", "danger"],
];
const hues: BadgeHue[] = [
  "azure",
  "glacier",
  "cobalt",
  "iris",
  "heather",
  "rose",
  "ember",
  "meadow",
  "jade",
];

const iconOf = (badge: HTMLElement) => badge.querySelector('[data-slot="badge-icon"]');

describe("status and hue", () => {
  it.each(statusTones)("gives %s the %s tone and a hidden icon", (status, tone) => {
    render(<Badge status={status}>Label</Badge>);
    const badge = screen.getByText("Label");
    expect(badge.dataset["status"]).toBe(status);
    expect(badge.dataset["tone"]).toBe(tone);
    expect(iconOf(badge)?.getAttribute("aria-hidden")).toBe("true");
    expect(badge.textContent).toBe("Label");
  });

  it("draws a different icon for every status, so colour is not what tells them apart", () => {
    const { container } = render(
      <div>
        {statusTones.map(([status]) => (
          <Badge key={status} status={status}>
            {status}
          </Badge>
        ))}
      </div>,
    );
    const drawings = [...container.querySelectorAll('[data-slot="badge-icon"] path')].map((path) =>
      path.getAttribute("d"),
    );
    expect(new Set(drawings).size).toBe(8);
  });

  it("lets an explicit tone and icon win over the status's own", () => {
    render(
      <Badge status="done" tone="info" icon={<svg data-testid="own" />}>
        Shipped
      </Badge>,
    );
    const badge = screen.getByText("Shipped");
    expect(badge.dataset["tone"]).toBe("info");
    expect(iconOf(badge)?.innerHTML).toBe('<svg data-testid="own"></svg>');
  });

  it("hides the status's icon with icon null, keeping the tone", () => {
    render(
      <Badge status="failed" icon={null}>
        Failed
      </Badge>,
    );
    const badge = screen.getByText("Failed");
    expect(iconOf(badge)).toBeNull();
    expect(badge.dataset["tone"]).toBe("danger");
  });

  it("shows the dot in place of the status's icon", () => {
    render(
      <Badge status="done" dot>
        Done
      </Badge>,
    );
    const badge = screen.getByText("Done");
    expect(badge.querySelector('[data-slot="badge-dot"]')).not.toBeNull();
    expect(iconOf(badge)).toBeNull();
  });

  it.each(hues)("re-points the accent to %s for that badge, over any tone", (hue) => {
    render(
      <Badge hue={hue} tone="danger">
        Team
      </Badge>,
    );
    const badge = screen.getByText("Team");
    expect(badge.dataset["accent"]).toBe(hue);
    expect(badge.dataset["tone"]).toBe("accent");
  });

  it("has no axe violations in any status or hue, in every variant", async () => {
    const variants: BadgeVariant[] = ["subtle", "solid", "outline"];
    const { container } = render(
      <div>
        {variants.flatMap((variant) => [
          ...statusTones.map(([status]) => (
            <Badge key={`${variant}-${status}`} status={status} variant={variant}>
              {status}
            </Badge>
          )),
          ...hues.map((hue) => (
            <Badge key={`${variant}-${hue}`} hue={hue} variant={variant}>
              {hue}
            </Badge>
          )),
        ])}
      </div>,
    );
    expect(await axeViolations(container)).toEqual([]);
  });
});

describe("keyboard", () => {
  it("is not a tab stop as a plain badge", async () => {
    render(
      <>
        <button type="button">Before</button>
        <Badge>Draft</Badge>
        <button type="button">After</button>
      </>,
    );
    screen.getByRole("button", { name: "Before" }).focus();
    await userEvent.tab();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "After" }));
  });

  it("is focusable in the tab order when rendered as a link", async () => {
    render(
      <Badge render={<a href="#changelog" />} tone="accent">
        Changelog
      </Badge>,
    );
    await userEvent.tab();
    const link = screen.getByRole("link", { name: "Changelog" });
    expect(document.activeElement).toBe(link);
    expect(link.dataset["slot"]).toBe("badge");
  });
});

describe("axe", () => {
  const tones: BadgeTone[] = ["neutral", "accent", "success", "warning", "danger", "info"];
  const variants: BadgeVariant[] = ["subtle", "solid", "outline"];

  it("has no violations in any tone and variant, with a dot, an icon and as a link", async () => {
    const { container } = render(
      <div>
        {variants.flatMap((variant) =>
          tones.map((tone) => (
            <Badge key={`${variant}-${tone}`} tone={tone} variant={variant} dot>
              {tone}
            </Badge>
          )),
        )}
        <Badge icon={<svg />}>With icon</Badge>
        <Badge render={<a href="#next" />}>Linked</Badge>
      </div>,
    );
    expect(await axeViolations(container)).toEqual([]);
  });

  it("flags a link badge with no text, proving the check can fail", async () => {
    const { container } = render(<Badge render={<a href="#next" />} dot />);
    expect((await axeViolations(container)).join()).toContain("link-name");
  });
});
