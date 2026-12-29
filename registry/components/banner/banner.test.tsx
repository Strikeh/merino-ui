import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { axeViolations, describeContract } from "../../contract/harness";
import { Banner, BannerAction } from "./banner";

// Intent (feedback set: spinner, meter, banner, steps and upgrades): a full-width banner with a tone, an optional action and a close
// button; the caller decides whether a close is remembered.

describeContract({
  slot: "banner",
  render: (props) => <Banner {...props}>Planned maintenance on Sunday.</Banner>,
});

describe("interaction", () => {
  it("is a named region that shows its message, tone and action", () => {
    render(
      <Banner tone="warning" action={<BannerAction href="/plans">Choose a plan</BannerAction>}>
        Your trial ends in 3 days.
      </Banner>,
    );
    const region = screen.getByRole("region", { name: "Announcement" });
    expect(region.dataset["tone"]).toBe("warning");
    expect(region.textContent).toContain("Your trial ends in 3 days.");
    expect(screen.getByRole("link", { name: "Choose a plan" }).getAttribute("href")).toBe("/plans");
  });

  it("defaults to the info tone", () => {
    render(<Banner>Planned maintenance on Sunday.</Banner>);
    expect(screen.getByRole("region").dataset["tone"]).toBe("info");
  });

  it("closes itself when uncontrolled and reports the close", async () => {
    const onOpenChange = vi.fn();
    render(<Banner onOpenChange={onOpenChange}>Planned maintenance on Sunday.</Banner>);
    await userEvent.click(screen.getByRole("button", { name: "Dismiss" }));
    expect(screen.queryByRole("region")).toBeNull();
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("stays on the parent's value when controlled, so the parent decides what a close means", async () => {
    const onOpenChange = vi.fn();
    render(
      <Banner open onOpenChange={onOpenChange}>
        Planned maintenance on Sunday.
      </Banner>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Dismiss" }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(screen.getByRole("region")).toBeTruthy();
  });

  it("stays closed across a remount when the parent remembers the close", async () => {
    let remembered = false;
    function Page() {
      const [open, setOpen] = useState(!remembered);
      return (
        <Banner
          open={open}
          onOpenChange={(next) => {
            setOpen(next);
            remembered = !next;
          }}
        >
          Planned maintenance on Sunday.
        </Banner>
      );
    }
    const first = render(<Page />);
    await userEvent.click(screen.getByRole("button", { name: "Dismiss" }));
    first.unmount();
    render(<Page />);
    expect(screen.queryByRole("region")).toBeNull();
  });

  it("starts hidden with defaultOpen false and has no close button when closable is false", () => {
    const { rerender } = render(<Banner defaultOpen={false}>Hidden.</Banner>);
    expect(screen.queryByRole("region")).toBeNull();
    rerender(<Banner closable={false}>The last payment failed.</Banner>);
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("renders BannerAction as a button without href", async () => {
    const onClick = vi.fn();
    render(
      <Banner action={<BannerAction onClick={onClick}>Choose a plan</BannerAction>}>
        Your trial ends in 3 days.
      </Banner>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Choose a plan" }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});

describe("keyboard", () => {
  it("reaches the action, then the close button, and closes with Enter", async () => {
    render(
      <Banner action={<BannerAction href="/status">Read more</BannerAction>}>
        Planned maintenance on Sunday.
      </Banner>,
    );
    await userEvent.tab();
    expect(document.activeElement).toBe(screen.getByRole("link", { name: "Read more" }));
    await userEvent.tab();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Dismiss" }));
    await userEvent.keyboard("{Enter}");
    expect(screen.queryByRole("region")).toBeNull();
  });

  it("closes with Space", async () => {
    render(<Banner>Planned maintenance on Sunday.</Banner>);
    await userEvent.tab();
    await userEvent.keyboard(" ");
    expect(screen.queryByRole("region")).toBeNull();
  });
});

describe("axe", () => {
  it("has no violations in every tone, with and without an action", async () => {
    const { container } = render(
      <div>
        {(["neutral", "info", "success", "warning", "danger"] as const).map((tone) => (
          <Banner
            key={tone}
            tone={tone}
            label={`${tone} announcement`}
            action={<BannerAction href="/status">Read more</BannerAction>}
          >
            Planned maintenance on Sunday.
          </Banner>
        ))}
        <Banner closable={false} label="Payment">
          The last payment failed.
        </Banner>
      </div>,
    );
    expect(await axeViolations(container)).toEqual([]);
  });

  it("flags a close button with an empty name, proving the check can fail", async () => {
    const { container } = render(<Banner closeLabel="">Planned maintenance on Sunday.</Banner>);
    expect((await axeViolations(container)).join()).toContain("button-name");
  });
});
