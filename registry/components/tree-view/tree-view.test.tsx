import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { axeViolations, describeContract } from "../../contract/harness";
import { TreeItem, TreeView, type TreeViewProps } from "./tree-view";

function Documents(props: Partial<TreeViewProps>) {
  return (
    <TreeView aria-label="Documents" {...props}>
      <TreeItem label="Clients" defaultOpen>
        <TreeItem label="Acme">
          <TreeItem value="inv-0142" label="INV-0142.pdf" />
        </TreeItem>
        <TreeItem value="inv-0139" label="INV-0139.pdf" />
      </TreeItem>
      <TreeItem label="Templates" disabled>
        <TreeItem value="tpl-invoice" label="Invoice.docx" />
      </TreeItem>
    </TreeView>
  );
}

const row = (name: string) => screen.getByRole("button", { name });
const current = () =>
  document.querySelector('[data-slot="tree-view-row"][aria-current]')?.textContent ?? null;

describeContract({
  slot: "tree-view",
  render: (props) => <Documents {...props} />,
});

describe("interaction", () => {
  // The plan's ask: nested rows that open and close on Base UI Collapsible.
  it("opens and closes a branch row and reports its open state", async () => {
    render(<Documents />);
    const acme = row("Acme");
    expect(acme.getAttribute("aria-expanded")).toBe("false");
    await userEvent.click(acme);
    expect(acme.getAttribute("aria-expanded")).toBe("true");
    expect(row("INV-0142.pdf")).toBeTruthy();
    await userEvent.click(acme);
    expect(acme.getAttribute("aria-expanded")).toBe("false");
  });

  it("keeps a closed branch's rows in the page but inert", () => {
    render(<Documents />);
    const hidden = screen.getByText("INV-0142.pdf").closest("[inert]");
    expect(hidden?.getAttribute("data-slot")).toBe("tree-view-group");
  });

  it("indents each level by setting its depth on the row", () => {
    render(<Documents />);
    const depth = (name: string) =>
      screen
        .getByText(name)
        .closest<HTMLElement>('[data-slot="tree-view-row"]')
        ?.style.getPropertyValue("--merino-tree-depth");
    expect(depth("Clients")).toBe("0");
    expect(depth("Acme")).toBe("1");
    expect(depth("INV-0142.pdf")).toBe("2");
  });

  // The plan's ask: one row can be current.
  it("makes a picked row the only current one and reports its value", async () => {
    const onValueChange = vi.fn();
    render(<Documents defaultValue="inv-0139" onValueChange={onValueChange} />);
    expect(current()).toBe("INV-0139.pdf");
    await userEvent.click(row("Acme"));
    await userEvent.click(row("INV-0142.pdf"));
    expect(current()).toBe("INV-0142.pdf");
    expect(document.querySelectorAll("[aria-current]")).toHaveLength(1);
    expect(onValueChange).toHaveBeenCalledWith("inv-0142");
  });

  it("stays on the controlled value until the parent changes it", async () => {
    function Controlled() {
      const [value, setValue] = useState<string | null>("inv-0139");
      return (
        <>
          <Documents value={value} onValueChange={() => undefined} />
          <button type="button" onClick={() => setValue(null)}>
            Clear
          </button>
        </>
      );
    }
    render(<Controlled />);
    await userEvent.click(row("Acme"));
    await userEvent.click(row("INV-0142.pdf"));
    expect(current()).toBe("INV-0139.pdf");
    await userEvent.click(row("Clear"));
    expect(current()).toBeNull();
  });

  it("follows a controlled open state", async () => {
    const onOpenChange = vi.fn();
    render(
      <TreeView>
        <TreeItem label="Archive" open={false} onOpenChange={onOpenChange}>
          <TreeItem value="q3" label="Q3 report.xlsx" />
        </TreeItem>
      </TreeView>,
    );
    await userEvent.click(row("Archive"));
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(row("Archive").getAttribute("aria-expanded")).toBe("false");
  });

  it("marks a current link row as the current page", () => {
    render(
      <TreeView value="expenses">
        <TreeItem value="expenses" label="Expenses" render={<a href="#expenses" />} />
      </TreeView>,
    );
    const link = screen.getByRole("link", { name: "Expenses" });
    expect(link.getAttribute("aria-current")).toBe("page");
  });
});

describe("keyboard", () => {
  // The plan's ask: Tab moves between rows, with no arrow-key navigation.
  it("moves between visible rows with Tab and skips rows inside closed branches", async () => {
    render(<Documents />);
    await userEvent.tab();
    expect(document.activeElement).toBe(row("Clients"));
    await userEvent.tab();
    expect(document.activeElement).toBe(row("Acme"));
    await userEvent.tab();
    expect(document.activeElement).toBe(row("INV-0139.pdf"));
  });

  it("opens a branch with Enter and closes it with Space", async () => {
    render(<Documents />);
    await userEvent.tab();
    await userEvent.tab();
    await userEvent.keyboard("{Enter}");
    expect(row("Acme").getAttribute("aria-expanded")).toBe("true");
    await userEvent.tab();
    expect(document.activeElement).toBe(row("INV-0142.pdf"));
    await userEvent.tab({ shift: true });
    await userEvent.keyboard(" ");
    expect(row("Acme").getAttribute("aria-expanded")).toBe("false");
  });

  it("makes the focused row current with Enter", async () => {
    render(<Documents />);
    row("INV-0139.pdf").focus();
    await userEvent.keyboard("{Enter}");
    expect(current()).toBe("INV-0139.pdf");
  });

  it("leaves arrow keys to the page, since rows are plain tab stops", async () => {
    render(<Documents />);
    row("Clients").focus();
    await userEvent.keyboard("{ArrowDown}");
    expect(document.activeElement).toBe(row("Clients"));
  });

  it("skips a disabled branch", async () => {
    render(<Documents />);
    row("INV-0139.pdf").focus();
    await userEvent.tab();
    expect(document.activeElement).toBe(document.body);
  });
});

describe("axe", () => {
  it("has no violations with open, closed, current and disabled rows", async () => {
    const { container } = render(<Documents defaultValue="inv-0139" />);
    expect(await axeViolations(container)).toEqual([]);
  });

  it("flags a row with no name, proving the check can fail", async () => {
    const { container } = render(
      <TreeView>
        <TreeItem value="empty" label="" />
      </TreeView>,
    );
    expect((await axeViolations(container)).join()).toContain("button-name");
  });
});
