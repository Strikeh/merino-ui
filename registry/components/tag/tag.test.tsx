import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { axeViolations, describeContract } from "../../contract/harness";
import { Tag } from "./tag";

describeContract({
  slot: "tag",
  render: (props) => <Tag {...props}>Design</Tag>,
});

describe("interaction", () => {
  // The plan's ask: a remove button named for the tag, such as "Remove Design".
  it("names the remove button for the tag and calls onRemove when pressed", async () => {
    const removeTag = vi.fn();
    render(<Tag onRemove={removeTag}>Design</Tag>);
    await userEvent.click(screen.getByRole("button", { name: "Remove Design" }));
    expect(removeTag).toHaveBeenCalledTimes(1);
  });

  it("takes a remove name of the caller's own for a tag whose label is not plain text", () => {
    render(
      <Tag onRemove={() => undefined} removeLabel="Remove filter Client: Acme Studio">
        <strong>Client:</strong> Acme Studio
      </Tag>,
    );
    expect(screen.getByRole("button", { name: "Remove filter Client: Acme Studio" })).toBeTruthy();
  });

  it("shows no button without onRemove", () => {
    render(<Tag>Design</Tag>);
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("draws the dot only when asked, hidden from assistive technology", () => {
    const { container, rerender } = render(<Tag tone="success">Approved</Tag>);
    expect(container.querySelector('[data-slot="tag-dot"]')).toBeNull();
    rerender(
      <Tag dot tone="success">
        Approved
      </Tag>,
    );
    const dot = container.querySelector('[data-slot="tag-dot"]');
    expect(dot?.getAttribute("aria-hidden")).toBe("true");
    expect(dot?.className).toContain("bg-(--merino-success-mark,var(--merino-success))");
  });

  it("ignores presses on the remove button while disabled", async () => {
    const removeTag = vi.fn();
    render(
      <Tag disabled onRemove={removeTag}>
        Archived
      </Tag>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Remove Archived" }));
    expect(removeTag).not.toHaveBeenCalled();
  });
});

describe("keyboard", () => {
  it("reaches the remove button with Tab and removes with Enter and Space", async () => {
    const removeTag = vi.fn();
    render(<Tag onRemove={removeTag}>Design</Tag>);
    await userEvent.tab();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Remove Design" }));
    await userEvent.keyboard("{Enter}");
    await userEvent.keyboard(" ");
    expect(removeTag).toHaveBeenCalledTimes(2);
  });

  it("skips a disabled remove button and the tag itself", async () => {
    render(
      <>
        <Tag disabled onRemove={() => undefined}>
          Archived
        </Tag>
        <Tag>Invoice</Tag>
        <button type="button">After</button>
      </>,
    );
    await userEvent.tab();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "After" }));
  });
});

describe("axe", () => {
  it("has no violations with a dot, a remove button and disabled", async () => {
    const { container } = render(
      <ul aria-label="Labels">
        <li>
          <Tag dot tone="accent" onRemove={() => undefined}>
            Design
          </Tag>
        </li>
        <li>
          <Tag size="sm" disabled onRemove={() => undefined}>
            Archived
          </Tag>
        </li>
      </ul>,
    );
    expect(await axeViolations(container)).toEqual([]);
  });

  it("flags an icon-only remove button with no name, proving the check can fail", async () => {
    const { container } = render(
      <Tag onRemove={() => undefined} removeLabel="">
        <span aria-hidden="true">●</span>
      </Tag>,
    );
    expect((await axeViolations(container)).join()).toContain("button-name");
  });
});
