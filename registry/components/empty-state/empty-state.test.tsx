import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { axeViolations, describeContract } from "../../contract/harness";
import {
  EmptyState,
  EmptyStateActions,
  EmptyStateDescription,
  EmptyStateIcon,
  EmptyStateTitle,
} from "./empty-state";

describeContract({
  slot: "empty-state",
  render: (props) => (
    <EmptyState {...props}>
      <EmptyStateTitle>No projects yet</EmptyStateTitle>
    </EmptyState>
  ),
});

describe("interaction", () => {
  it("defaults to a centred, medium block and exposes size and align as hooks", () => {
    render(
      <EmptyState>
        <EmptyStateTitle>Nothing here</EmptyStateTitle>
      </EmptyState>,
    );
    const root = document.querySelector<HTMLElement>('[data-slot="empty-state"]');
    expect(root?.dataset["size"]).toBe("md");
    expect(root?.dataset["align"]).toBe("center");
    expect(root?.className).toContain("text-center");
  });

  it("aligns to the start edge when asked", () => {
    render(
      <EmptyState align="start" size="lg">
        <EmptyStateTitle>Nothing here</EmptyStateTitle>
      </EmptyState>,
    );
    const root = document.querySelector<HTMLElement>('[data-slot="empty-state"]');
    expect(root?.dataset["align"]).toBe("start");
    expect(root?.dataset["size"]).toBe("lg");
    expect(root?.className).not.toContain("text-center");
  });

  it("renders the title as an h3 by default and as the requested level with `as`", () => {
    render(
      <EmptyState>
        <EmptyStateTitle>Default level</EmptyStateTitle>
        <EmptyStateTitle as="h2">Second level</EmptyStateTitle>
      </EmptyState>,
    );
    expect(screen.getByRole("heading", { level: 3, name: "Default level" })).toBeTruthy();
    expect(screen.getByRole("heading", { level: 2, name: "Second level" })).toBeTruthy();
  });

  it("hides the icon from assistive technology", () => {
    render(
      <EmptyState>
        <EmptyStateIcon>
          <svg data-testid="glyph" />
        </EmptyStateIcon>
        <EmptyStateTitle>Nothing here</EmptyStateTitle>
      </EmptyState>,
    );
    const icon = document.querySelector('[data-slot="empty-state-icon"]');
    expect(icon?.getAttribute("aria-hidden")).toBe("true");
    expect(icon?.querySelector('[data-testid="glyph"]')).not.toBeNull();
  });

  it("lets a caller class override the default padding", () => {
    render(<EmptyState size="sm" className="py-2" />);
    const classes = (
      document.querySelector('[data-slot="empty-state"]') as HTMLElement
    ).className.split(/\s+/);
    expect(classes).toContain("py-2");
    expect(classes).not.toContain("py-6");
  });
});

describe("keyboard", () => {
  it("is not a tab stop itself, and its action buttons are reached in order", async () => {
    render(
      <>
        <button type="button">Before</button>
        <EmptyState>
          <EmptyStateTitle>Nothing here</EmptyStateTitle>
          <EmptyStateActions>
            <button type="button">Create</button>
            <button type="button">Import</button>
          </EmptyStateActions>
        </EmptyState>
      </>,
    );
    screen.getByRole("button", { name: "Before" }).focus();
    await userEvent.tab();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Create" }));
    await userEvent.tab();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Import" }));
  });
});

describe("axe", () => {
  it("has no violations with every part", async () => {
    const { container } = render(
      <EmptyState>
        <EmptyStateIcon>
          <svg />
        </EmptyStateIcon>
        <EmptyStateTitle>No projects yet</EmptyStateTitle>
        <EmptyStateDescription>Create a project to start.</EmptyStateDescription>
        <EmptyStateActions>
          <button type="button">New project</button>
        </EmptyStateActions>
      </EmptyState>,
    );
    expect(await axeViolations(container)).toEqual([]);
  });

  it("flags an action button without a name, proving the check can fail", async () => {
    const { container } = render(
      <EmptyState>
        <EmptyStateTitle>No projects yet</EmptyStateTitle>
        <EmptyStateActions>
          <button type="button" />
        </EmptyStateActions>
      </EmptyState>,
    );
    expect((await axeViolations(container)).join()).toContain("button-name");
  });
});
