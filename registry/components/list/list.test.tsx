import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { axeViolations, describeContract } from "../../contract/harness";
import { List, ListItem } from "./list";

describeContract({
  slot: "list",
  render: (props) => (
    <List {...props}>
      <ListItem title="Ana Verbeke" />
    </List>
  ),
});

describe("interaction", () => {
  // The plan's ask: rows with a leading avatar or icon, title, description and trailing actions.
  it("renders each row as a list item with media, title, description and actions in order", () => {
    const { container } = render(
      <List aria-label="Team">
        <ListItem
          media={<span>AV</span>}
          title="Ana Verbeke"
          description="ana@studio.be"
          actions={<button type="button">Actions for Ana Verbeke</button>}
        />
      </List>,
    );
    const row = screen.getByRole("listitem");
    expect(screen.getByRole("list", { name: "Team" })).toBeTruthy();
    const parts = [...row.querySelectorAll("[data-slot]")].map((el) =>
      el.getAttribute("data-slot"),
    );
    expect(parts).toEqual([
      "list-item-media",
      "list-item-text",
      "list-item-title",
      "list-item-description",
      "list-item-actions",
    ]);
    expect(within(row).getByRole("button", { name: "Actions for Ana Verbeke" })).toBeTruthy();
    expect(container.querySelector('[data-slot="list-item-title"]')?.textContent).toBe(
      "Ana Verbeke",
    );
  });

  it("leaves out the parts a row does not use", () => {
    const { container } = render(
      <List>
        <ListItem title="Close November's books" />
      </List>,
    );
    for (const part of ["media", "description", "actions"])
      expect(container.querySelector(`[data-slot="list-item-${part}"]`)).toBeNull();
  });

  // Intent: the soft style draws no line around a list; the outline one keeps an edge that a system
  // asking for more contrast or its own colours can paint.
  it("keeps an unseen edge for outline and none for plain", () => {
    const { container, rerender } = render(
      <List>
        <ListItem title="Ana Verbeke" />
      </List>,
    );
    const root = () => container.querySelector<HTMLElement>('[data-slot="list"]');
    expect(root()?.className).toContain("border-(--merino-control-edge)");
    rerender(
      <List variant="plain">
        <ListItem title="Ana Verbeke" />
      </List>,
    );
    expect(root()?.className).not.toContain("border-(--merino-control-edge)");
    expect(root()?.dataset["variant"]).toBe("plain");
  });
});

describe("keyboard", () => {
  it("adds no tab stops; focus moves through the actions row by row", async () => {
    render(
      <List>
        <ListItem title="Ana Verbeke" actions={<button type="button">Actions for Ana</button>} />
        <ListItem title="Tom De Smet" actions={<button type="button">Actions for Tom</button>} />
      </List>,
    );
    await userEvent.tab();
    expect(document.activeElement?.textContent).toBe("Actions for Ana");
    await userEvent.tab();
    expect(document.activeElement?.textContent).toBe("Actions for Tom");
  });
});

describe("axe", () => {
  it("has no violations in both variants", async () => {
    const { container } = render(
      <div>
        <List aria-label="Team">
          <ListItem
            media={<span aria-hidden="true">AV</span>}
            title="Ana Verbeke"
            description="ana@studio.be"
            actions={<button type="button">Actions for Ana Verbeke</button>}
          />
        </List>
        <List variant="plain" aria-label="This week">
          <ListItem title="Send the Q1 launch plan" />
        </List>
      </div>,
    );
    expect(await axeViolations(container)).toEqual([]);
  });

  it("flags an unnamed icon button in the actions, proving the check can fail", async () => {
    const { container } = render(
      <List>
        <ListItem title="Ana Verbeke" actions={<button type="button" />} />
      </List>,
    );
    expect((await axeViolations(container)).join()).toContain("button-name");
  });
});
