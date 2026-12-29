import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { axeViolations, describeContract, renderInDark, themeOf } from "../../contract/harness";
import { Button } from "../button/button";
import { IconButton } from "./icon-button";

const icon = <svg aria-hidden="true" />;

// Intent source: the button-family plan (icon-button): label required as name and tooltip, shortcut, ghost default.
describeContract({
  slot: "icon-button",
  render: (props) => (
    <IconButton label="Edit page" {...props}>
      {icon}
    </IconButton>
  ),
});

describe("interaction", () => {
  it("names the button by its label", () => {
    render(<IconButton label="Edit page">{icon}</IconButton>);
    expect(screen.getByRole("button", { name: "Edit page" })).toBeTruthy();
  });

  it("shows the label as a tooltip on hover", async () => {
    render(<IconButton label="Edit page">{icon}</IconButton>);
    await userEvent.hover(screen.getByRole("button", { name: "Edit page" }));
    expect((await screen.findByRole("tooltip")).textContent).toBe("Edit page");
  });

  it("adds the shortcut to the tooltip and to aria-keyshortcuts, and binds no key", async () => {
    const onClick = vi.fn();
    render(
      <IconButton label="Edit page" shortcut="E" onClick={onClick}>
        {icon}
      </IconButton>,
    );
    const button = screen.getByRole("button", { name: "Edit page" });
    expect(button.getAttribute("aria-keyshortcuts")).toBe("E");
    await userEvent.hover(button);
    expect((await screen.findByRole("tooltip")).textContent).toBe("Edit pageE");
    await userEvent.keyboard("e");
    expect(onClick).not.toHaveBeenCalled();
  });

  it("hides only the tooltip with tooltip={false}; the name stays", async () => {
    render(
      <IconButton label="Edit page" tooltip={false}>
        {icon}
      </IconButton>,
    );
    await userEvent.hover(screen.getByRole("button", { name: "Edit page" }));
    expect(screen.queryByRole("tooltip")).toBeNull();
  });

  it("defaults to the ghost look and a square control, and lets the caller pick another look", () => {
    render(
      <>
        <IconButton label="Edit page">{icon}</IconButton>
        <IconButton label="Share" variant="secondary">
          {icon}
        </IconButton>
      </>,
    );
    const ghost = screen.getByRole("button", { name: "Edit page" });
    expect(ghost.dataset["variant"]).toBe("ghost");
    expect(ghost.className.split(/\s+/)).toContain("size-(--merino-control-h-md)");
    expect(screen.getByRole("button", { name: "Share" }).dataset["variant"]).toBe("secondary");
  });

  it("calls onClick once per press", async () => {
    const onClick = vi.fn();
    render(
      <IconButton label="Edit page" onClick={onClick}>
        {icon}
      </IconButton>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Edit page" }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("shows the tooltip inside the container, within its theme", async () => {
    renderInDark((container) => (
      <IconButton label="Edit page" container={container}>
        {icon}
      </IconButton>
    ));
    await userEvent.hover(screen.getByRole("button", { name: "Edit page" }));
    expect(themeOf(await screen.findByRole("tooltip"))).toBe("dark");
  });
});

describe("keyboard", () => {
  it("opens the tooltip on focus and closes it with Escape", async () => {
    render(<IconButton label="Edit page">{icon}</IconButton>);
    await userEvent.tab();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Edit page" }));
    expect((await screen.findByRole("tooltip")).textContent).toBe("Edit page");
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("tooltip")).toBeNull());
  });

  it("activates with Enter and with Space", async () => {
    const onClick = vi.fn();
    render(
      <IconButton label="Edit page" onClick={onClick}>
        {icon}
      </IconButton>,
    );
    await userEvent.tab();
    await userEvent.keyboard("{Enter}");
    await userEvent.keyboard(" ");
    expect(onClick).toHaveBeenCalledTimes(2);
  });

  it("is skipped by Tab when disabled", async () => {
    render(
      <>
        <IconButton label="Edit page" disabled>
          {icon}
        </IconButton>
        <Button>Next</Button>
      </>,
    );
    await userEvent.tab();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Next" }));
  });
});

describe("axe", () => {
  it("has no violations in any look or state", async () => {
    const { container } = render(
      <div>
        <IconButton label="Edit page" shortcut="E">
          {icon}
        </IconButton>
        <IconButton label="Share" variant="soft" tooltip={false}>
          {icon}
        </IconButton>
        <IconButton label="Delete" variant="destructive" disabled>
          {icon}
        </IconButton>
      </div>,
    );
    expect(await axeViolations(container)).toEqual([]);
  });

  it("flags an empty label, proving the check can fail", async () => {
    const { container } = render(<IconButton label="">{icon}</IconButton>);
    expect((await axeViolations(container)).join()).toContain("button-name");
  });
});
