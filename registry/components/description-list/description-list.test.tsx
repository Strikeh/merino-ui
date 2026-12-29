import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { axeViolations, describeContract } from "../../contract/harness";
import { DescriptionItem, DescriptionList } from "./description-list";

describeContract({
  slot: "description-list",
  render: (props) => (
    <DescriptionList {...props}>
      <DescriptionItem label="Client">Acme Studio</DescriptionItem>
    </DescriptionList>
  ),
});

describe("interaction", () => {
  // The plan's ask: label and value pairs as a dl.
  it("renders each pair as a term and its definition inside a dl", () => {
    render(
      <DescriptionList>
        <DescriptionItem label="Client">Acme Studio</DescriptionItem>
        <DescriptionItem label="Due">23 Dec 2026</DescriptionItem>
      </DescriptionList>,
    );
    const terms = screen.getAllByRole("term").map((t) => t.textContent);
    const values = screen.getAllByRole("definition").map((d) => d.textContent);
    expect(terms).toEqual(["Client", "Due"]);
    expect(values).toEqual(["Acme Studio", "23 Dec 2026"]);
    expect(screen.getAllByRole("term")[0]?.closest("dl")?.dataset["slot"]).toBe("description-list");
  });

  // The plan's ask: one or two columns.
  it("lays pairs in two columns from the md breakpoint only when asked", () => {
    const { container, rerender } = render(
      <DescriptionList>
        <DescriptionItem label="Client">Acme Studio</DescriptionItem>
      </DescriptionList>,
    );
    const root = () => container.querySelector<HTMLElement>("dl");
    expect(root()?.className).not.toContain("md:grid-cols-2");
    rerender(
      <DescriptionList columns={2}>
        <DescriptionItem label="Client">Acme Studio</DescriptionItem>
      </DescriptionList>,
    );
    expect(root()?.className).toContain("md:grid-cols-2");
    expect(root()?.dataset["columns"]).toBe("2");
  });

  it("exposes the layout and dividers as hooks", () => {
    const { container } = render(
      <DescriptionList layout="stacked" dividers>
        <DescriptionItem label="Client">Acme Studio</DescriptionItem>
      </DescriptionList>,
    );
    const root = container.querySelector<HTMLElement>("dl");
    expect(root?.dataset["layout"]).toBe("stacked");
    expect(root?.hasAttribute("data-dividers")).toBe(true);
  });

  it("keeps rich values such as links inside the definition", () => {
    render(
      <DescriptionList>
        <DescriptionItem label="Attachment">
          <a href="#pdf">INV-0142.pdf</a>
        </DescriptionItem>
      </DescriptionList>,
    );
    const value = screen.getByRole("definition");
    expect(within(value).getByRole("link", { name: "INV-0142.pdf" })).toBeTruthy();
  });
});

describe("keyboard", () => {
  it("adds no tab stops; only links inside values take focus", async () => {
    render(
      <DescriptionList>
        <DescriptionItem label="Client">Acme Studio</DescriptionItem>
        <DescriptionItem label="Attachment">
          <a href="#pdf">INV-0142.pdf</a>
        </DescriptionItem>
      </DescriptionList>,
    );
    await userEvent.tab();
    expect(document.activeElement).toBe(screen.getByRole("link"));
    await userEvent.tab();
    expect(document.activeElement).toBe(document.body);
  });
});

describe("axe", () => {
  it("has no violations in both layouts", async () => {
    const { container } = render(
      <div>
        <DescriptionList>
          <DescriptionItem label="Client">Acme Studio</DescriptionItem>
        </DescriptionList>
        <DescriptionList layout="stacked" columns={2} dividers>
          <DescriptionItem label="Email">ana@studio.be</DescriptionItem>
          <DescriptionItem label="Role">Admin</DescriptionItem>
        </DescriptionList>
      </div>,
    );
    expect(await axeViolations(container)).toEqual([]);
  });

  it("flags a dl holding a bare paragraph, proving the check can fail", async () => {
    const { container } = render(
      <DescriptionList>
        <p>Acme Studio</p>
      </DescriptionList>,
    );
    expect((await axeViolations(container)).join()).toContain("definition-list");
  });
});
