import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef } from "react";
import { describe, expect, it } from "vitest";
import { axeViolations, describeContract } from "../../contract/harness";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "./table";

function Example(props: Record<string, unknown>) {
  return (
    <Table aria-label="Invoices" {...props}>
      <TableCaption>Recent invoices</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Invoice</TableHead>
          <TableHead align="end">Amount</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow selected>
          <TableHead scope="row">INV-0042</TableHead>
          <TableCell numeric>€1,240.00</TableCell>
        </TableRow>
        <TableRow>
          <TableHead scope="row">INV-0041</TableHead>
          <TableCell numeric>€860.50</TableCell>
        </TableRow>
      </TableBody>
      <TableFooter>
        <TableRow>
          <TableCell>Total</TableCell>
          <TableCell numeric>€2,100.50</TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  );
}

describeContract({
  slot: "table",
  composable: false,
  render: (props) => <Example {...props} />,
});

describe("interaction", () => {
  it("renders real table semantics with a caption, header cells and a footer", () => {
    render(<Example />);
    expect(screen.getByRole("table", { name: "Recent invoices" })).toBeTruthy();
    expect(screen.getAllByRole("columnheader").map((c) => c.textContent)).toEqual([
      "Invoice",
      "Amount",
    ]);
    expect(screen.getByRole("rowheader", { name: "INV-0042" })).toBeTruthy();
    expect(screen.getAllByRole("row")).toHaveLength(4);
  });

  it("gives header cells scope col by default and honours scope row", () => {
    render(<Example />);
    expect(screen.getByRole("columnheader", { name: "Invoice" }).getAttribute("scope")).toBe("col");
    expect(screen.getByRole("rowheader", { name: "INV-0041" }).getAttribute("scope")).toBe("row");
  });

  it("right-aligns and marks a numeric cell, and honours an explicit align", () => {
    render(
      <Table aria-label="Figures">
        <TableBody>
          <TableRow>
            <TableCell numeric>12</TableCell>
            <TableCell numeric align="start">
              34
            </TableCell>
            <TableCell>text</TableCell>
          </TableRow>
        </TableBody>
      </Table>,
    );
    const [first, second, third] = screen.getAllByRole("cell");
    expect(first?.dataset["align"]).toBe("end");
    expect(first?.className).toContain("tabular-nums");
    expect(second?.dataset["align"]).toBe("start");
    expect(third?.dataset["align"]).toBe("start");
    expect(third?.className).not.toContain("tabular-nums");
  });

  it("only marks a selected row; it keeps no selection of its own", async () => {
    render(<Example />);
    const rows = screen.getAllByRole("row");
    expect(rows[1]?.hasAttribute("data-selected")).toBe(true);
    expect(rows[2]?.hasAttribute("data-selected")).toBe(false);
    await userEvent.click(rows[2] as HTMLElement);
    expect(rows[2]?.hasAttribute("data-selected")).toBe(false);
    expect(rows[1]?.hasAttribute("data-selected")).toBe(true);
  });

  it("exposes striped, sticky header and density as hooks on the root", () => {
    const { container } = render(<Example striped stickyHeader density="comfortable" />);
    const root = container.querySelector<HTMLElement>('[data-slot="table"]');
    expect(root?.hasAttribute("data-striped")).toBe(true);
    expect(root?.hasAttribute("data-sticky-header")).toBe(true);
    expect(root?.dataset["density"]).toBe("comfortable");
  });

  it("keeps the table's own density off the root when not set", () => {
    const { container } = render(<Example />);
    expect(container.querySelector('[data-slot="table"]')?.hasAttribute("data-density")).toBe(
      false,
    );
  });

  it("points tableRef at the inner table element", () => {
    const tableRef = createRef<HTMLTableElement>();
    render(<Example tableRef={tableRef} />);
    expect(tableRef.current?.tagName).toBe("TABLE");
  });

  it("lets a row render as another element and keeps its hook", () => {
    render(
      <Table aria-label="Custom">
        <TableBody>
          <TableRow render={<tr data-custom="yes" />}>
            <TableCell>Cell</TableCell>
          </TableRow>
        </TableBody>
      </Table>,
    );
    const row = screen.getByRole("row");
    expect(row.getAttribute("data-custom")).toBe("yes");
    expect(row.dataset["slot"]).toBe("table-row");
  });
});

describe("keyboard", () => {
  it("makes the scroll area a single tab stop that scrolls a wide table without a mouse", async () => {
    render(<Example />);
    await userEvent.tab();
    expect(document.activeElement).toBe(screen.getByRole("region", { name: "Invoices" }));
  });

  it("is a named region only when a name is given", () => {
    const { container } = render(
      <Table>
        <TableBody>
          <TableRow>
            <TableCell>Cell</TableCell>
          </TableRow>
        </TableBody>
      </Table>,
    );
    expect(container.querySelector('[data-slot="table"]')?.hasAttribute("role")).toBe(false);
  });
});

describe("axe", () => {
  it("has no violations with caption, row headers, footer and striping", async () => {
    const { container } = render(<Example striped />);
    expect(await axeViolations(container)).toEqual([]);
  });

  it("flags a cell whose headers attribute points at nothing, proving the check can fail", async () => {
    const { container } = render(
      <Table aria-label="Bad">
        <TableBody>
          <TableRow>
            <TableCell>A</TableCell>
            <TableCell>B</TableCell>
          </TableRow>
          <TableRow>
            <TableCell>C</TableCell>
          </TableRow>
        </TableBody>
      </Table>,
    );
    const el = container.querySelector("td");
    el?.setAttribute("headers", "missing-id");
    expect((await axeViolations(container)).join()).toContain("td-headers-attr");
  });
});
