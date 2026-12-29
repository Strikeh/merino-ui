import type { ComponentProps } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { axeViolations, describeContract } from "../../contract/harness";
import { Button, type ButtonVariant } from "./button";

describeContract({ slot: "button", render: (props) => <Button {...props}>Save</Button> });

describe("interaction", () => {
  it("calls onClick once per press", async () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Save</Button>);
    await userEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("ignores a press while disabled", async () => {
    const onClick = vi.fn();
    render(
      <Button disabled onClick={onClick}>
        Save
      </Button>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(onClick).not.toHaveBeenCalled();
  });

  it("ignores a press while loading but stays focusable and announces busy", async () => {
    const onClick = vi.fn();
    render(
      <Button loading onClick={onClick}>
        Save
      </Button>,
    );
    const button = screen.getByRole("button", { name: "Save" });
    await userEvent.click(button);
    button.focus();
    expect(onClick).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(button);
    expect(button.getAttribute("aria-busy")).toBe("true");
    expect(button.dataset["state"]).toBe("loading");
  });

  it("keeps the label colour next to the size class, so the label stays readable", () => {
    render(
      <Button variant="primary" size="sm">
        Save
      </Button>,
    );
    const classes = screen.getByRole("button").className.split(/\s+/);
    expect(classes).toContain("text-accent-fg");
    expect(classes).toContain("text-ui-sm");
  });

  it("describes variant and size through data attributes", () => {
    render(
      <Button variant="primary" size="lg">
        Save
      </Button>,
    );
    const button = screen.getByRole("button");
    expect(button.dataset["variant"]).toBe("primary");
    expect(button.dataset["size"]).toBe("lg");
  });
});

// Source: the captain's ask for more button looks (soft and link), a count and a key hint.
describe("looks, count and shortcut", () => {
  it("sets soft and link through data-variant with their own fill and text colour", () => {
    render(
      <>
        <Button variant="soft">Invite</Button>
        <Button variant="link">Docs</Button>
      </>,
    );
    const soft = screen.getByRole("button", { name: "Invite" });
    const link = screen.getByRole("button", { name: "Docs" });
    expect(soft.dataset["variant"]).toBe("soft");
    // Soft is a grey fill with the normal text colour, and draws no outline of its own.
    expect(soft.className.split(/\s+/)).toContain("bg-(--merino-button-soft-bg)");
    expect(soft.className.split(/\s+/)).toContain("text-fg");
    expect(soft.className.split(/\s+/)).toContain("border-(--merino-control-edge)");
    expect(link.dataset["variant"]).toBe("link");
    expect(link.className.split(/\s+/)).toContain("underline");
    expect(link.className.split(/\s+/)).toContain("text-accent-text");
  });

  it("keeps secondary and md as the defaults", () => {
    render(<Button>Save</Button>);
    const button = screen.getByRole("button");
    expect(button.dataset["variant"]).toBe("secondary");
    expect(button.dataset["size"]).toBe("md");
  });

  it("reads the count as part of the name", () => {
    render(<Button count={12}>Inbox</Button>);
    expect(screen.getByRole("button", { name: "Inbox 12" })).toBeTruthy();
  });

  it("shows a count of zero instead of dropping it", () => {
    render(<Button count={0}>Inbox</Button>);
    expect(screen.getByRole("button", { name: "Inbox 0" })).toBeTruthy();
  });

  it("sets aria-keyshortcuts, keeps the hint out of the name and binds no key", async () => {
    const onClick = vi.fn();
    render(
      <Button shortcut="Mod K" onClick={onClick}>
        Search
      </Button>,
    );
    const button = screen.getByRole("button", { name: "Search" });
    expect(button.getAttribute("aria-keyshortcuts")).toBe("Control+K Meta+K");
    expect(button.querySelector("kbd")?.textContent).toBe("Ctrl K");
    await userEvent.keyboard("{Meta>}k{/Meta}{Control>}k{/Control}");
    expect(onClick).not.toHaveBeenCalled();
  });
});

// Intent: the captain's picture of a red counter on a button, with their choice on the badge plan
// that a filled button shows it white with a red number.
describe("urgent count", () => {
  const looks: Array<[ButtonVariant, string, string]> = [
    ["primary", "bg-danger-fg", "text-danger"],
    ["secondary", "bg-danger", "text-danger-fg"],
    ["ghost", "bg-danger", "text-danger-fg"],
    ["destructive", "bg-danger-fg", "text-danger"],
    ["soft", "bg-danger", "text-danger-fg"],
    ["link", "bg-danger", "text-danger-fg"],
  ];

  it.each(looks)("draws it on %s with %s and %s, still in the name", (variant, fill, text) => {
    render(
      <Button variant={variant} count={4} countTone="danger">
        Notifications
      </Button>,
    );
    const button = screen.getByRole("button", { name: "Notifications 4" });
    const count = button.querySelector<HTMLElement>('[data-slot="button-count"]')!;
    expect(count.dataset["countTone"]).toBe("danger");
    expect(count.className.split(/\s+/)).toEqual(expect.arrayContaining([fill, text]));
  });

  it("is neutral unless asked", () => {
    render(<Button count={4}>Inbox</Button>);
    const count = screen
      .getByRole("button")
      .querySelector<HTMLElement>('[data-slot="button-count"]')!;
    expect(count.dataset["countTone"]).toBe("neutral");
    expect(count.className.split(/\s+/)).toContain("bg-fg/10");
  });
});

describe("keyboard", () => {
  it("activates with Enter and with Space", async () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Save</Button>);
    await userEvent.tab();
    expect(document.activeElement).toBe(screen.getByRole("button"));
    await userEvent.keyboard("{Enter}");
    await userEvent.keyboard(" ");
    expect(onClick).toHaveBeenCalledTimes(2);
  });

  it("activates as a link target through the render prop with Enter", async () => {
    const onClick = vi.fn();
    render(
      <Button render={<a href="#x" />} onClick={onClick}>
        Docs
      </Button>,
    );
    await userEvent.tab();
    await userEvent.keyboard("{Enter}");
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("is skipped by Tab when disabled", async () => {
    render(
      <>
        <Button disabled>First</Button>
        <Button>Second</Button>
      </>,
    );
    await userEvent.tab();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Second" }));
  });

  // A Save that stays focusable until a form changes must still be announced as unavailable.
  it("keeps a disabled button reachable by Tab with focusableWhenDisabled, announced as unavailable, ignoring Enter", async () => {
    const onClick = vi.fn();
    render(
      <Button disabled focusableWhenDisabled onClick={onClick}>
        Save
      </Button>,
    );
    await userEvent.tab();
    const save = screen.getByRole("button", { name: "Save" });
    expect(document.activeElement).toBe(save);
    expect(save.getAttribute("aria-disabled")).toBe("true");
    await userEvent.keyboard("{Enter}");
    expect(onClick).not.toHaveBeenCalled();
  });
});

describe("axe", () => {
  it("has no violations in any variant or state", async () => {
    const { container } = render(
      <div>
        <Button variant="primary">Primary</Button>
        <Button variant="ghost">Ghost</Button>
        <Button variant="destructive" disabled>
          Delete
        </Button>
        <Button loading>Saving</Button>
        <Button variant="soft" count={3}>
          Reviews
        </Button>
        <Button variant="link" shortcut="Mod K">
          Search
        </Button>
        <Button iconOnly aria-label="Add item">
          +
        </Button>
      </div>,
    );
    expect(await axeViolations(container)).toEqual([]);
  });

  it("flags an icon-only button with no name, proving the check can fail", async () => {
    const { container } = render(
      <Button iconOnly>
        <svg aria-hidden="true" />
      </Button>,
    );
    expect((await axeViolations(container)).join()).toContain("button-name");
  });
});

describe("link composition", () => {
  it("keeps the link role when rendered as an anchor, so navigation is announced as a link", () => {
    render(
      <Button render={<a href="#docs" />} variant="ghost">
        Read the docs
      </Button>,
    );
    const link = screen.getByRole("link", { name: "Read the docs" });
    expect(link.getAttribute("href")).toBe("#docs");
    expect(link.dataset["slot"]).toBe("button");
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("keeps role=button on a non-link element render so a clickable div stays announced", () => {
    render(<Button render={<div />}>Open menu</Button>);
    expect(screen.getByRole("button", { name: "Open menu" }).tagName).toBe("DIV");
  });

  // A div has no disabled attribute, so aria-disabled is the only way a screen reader learns it is off.
  it("announces a disabled non-button element render as unavailable", () => {
    render(
      <Button render={<div />} disabled>
        Open menu
      </Button>,
    );
    expect(screen.getByRole("button", { name: "Open menu" }).getAttribute("aria-disabled")).toBe(
      "true",
    );
  });

  it("gives a link component with an href the link role and no console error", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    function RouterLink({ href, ...rest }: ComponentProps<"a">) {
      return <a href={href} {...rest} />;
    }
    render(<Button render={<RouterLink href="/docs" />}>Docs</Button>);
    const link = screen.getByRole("link", { name: "Docs" });
    expect(link.getAttribute("type")).toBeNull();
    expect(screen.queryByRole("button")).toBeNull();
    expect(error).not.toHaveBeenCalled();
    error.mockRestore();
  });
});
