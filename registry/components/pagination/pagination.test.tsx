import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { UiProvider } from "@merino-ui/core";
import { axeViolations, describeContract, renderInDark, themeOf } from "../../contract/harness";
import { getPageRange, Pagination } from "./pagination";

describeContract({
  slot: "pagination",
  render: (props) => <Pagination pageCount={5} {...props} />,
});

describe("getPageRange", () => {
  // Intent: the page list keeps its length while paging, so the control never changes width.
  it.each([
    { page: 1, pageCount: 20, expected: [1, 2, 3, 4, 5, "end-ellipsis", 20] },
    { page: 5, pageCount: 20, expected: [1, "start-ellipsis", 4, 5, 6, "end-ellipsis", 20] },
    { page: 20, pageCount: 20, expected: [1, "start-ellipsis", 16, 17, 18, 19, 20] },
    { page: 4, pageCount: 20, expected: [1, 2, 3, 4, 5, "end-ellipsis", 20] },
    { page: 17, pageCount: 20, expected: [1, "start-ellipsis", 16, 17, 18, 19, 20] },
    { page: 3, pageCount: 7, expected: [1, 2, 3, 4, 5, 6, 7] },
    { page: 1, pageCount: 1, expected: [1] },
    { page: 1, pageCount: 0, expected: [] },
  ] as const)("lists $expected for page $page of $pageCount", ({ page, pageCount, expected }) => {
    expect(getPageRange({ page, pageCount })).toEqual(expected);
  });

  it("honours siblingCount and boundaryCount", () => {
    expect(getPageRange({ page: 10, pageCount: 30, siblingCount: 0, boundaryCount: 2 })).toEqual([
      1,
      2,
      "start-ellipsis",
      10,
      "end-ellipsis",
      29,
      30,
    ]);
  });
});

describe("interaction", () => {
  it("names the landmark, marks the current page and disables previous on the first page", () => {
    render(<Pagination pageCount={5} aria-label="Search results" />);
    expect(screen.getByRole("navigation", { name: "Search results" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Page 1" }).getAttribute("aria-current")).toBe(
      "page",
    );
    expect(screen.getByRole("button", { name: "Page 2" }).getAttribute("aria-current")).toBeNull();
    expect(screen.getByRole("button", { name: "Previous page" }).hasAttribute("disabled")).toBe(
      true,
    );
  });

  it("defaults the landmark name to Pagination", () => {
    render(<Pagination pageCount={3} />);
    expect(screen.getByRole("navigation", { name: "Pagination" })).toBeTruthy();
  });

  it("moves with next, previous and a page number when uncontrolled", async () => {
    const onPageChange = vi.fn();
    render(<Pagination pageCount={20} defaultPage={5} onPageChange={onPageChange} />);
    await userEvent.click(screen.getByRole("button", { name: "Next page" }));
    expect(screen.getByRole("button", { name: "Page 6" }).getAttribute("aria-current")).toBe(
      "page",
    );
    await userEvent.click(screen.getByRole("button", { name: "Previous page" }));
    await userEvent.click(screen.getByRole("button", { name: "Page 20" }));
    expect(onPageChange.mock.calls).toEqual([[6], [5], [20]]);
  });

  it("stays on the parent's page until the parent changes it", async () => {
    const onPageChange = vi.fn();
    function Held() {
      return <Pagination pageCount={5} page={2} onPageChange={onPageChange} />;
    }
    render(<Held />);
    await userEvent.click(screen.getByRole("button", { name: "Page 3" }));
    expect(onPageChange).toHaveBeenCalledWith(3);
    expect(screen.getByRole("button", { name: "Page 2" }).getAttribute("aria-current")).toBe(
      "page",
    );
  });

  it("follows a controlled value that the parent updates", async () => {
    function Controlled() {
      const [page, setPage] = useState(1);
      return <Pagination pageCount={5} page={page} onPageChange={setPage} />;
    }
    render(<Controlled />);
    await userEvent.click(screen.getByRole("button", { name: "Page 4" }));
    expect(screen.getByRole("button", { name: "Page 4" }).getAttribute("aria-current")).toBe(
      "page",
    );
  });

  it("disables next on the last page", () => {
    render(<Pagination pageCount={3} defaultPage={3} />);
    expect(screen.getByRole("button", { name: "Next page" }).hasAttribute("disabled")).toBe(true);
  });

  it("renders pages as links through the UiProvider link component when given getHref", async () => {
    const onPageChange = vi.fn();
    const Link = ({ href, children, ...rest }: { href: string; children?: React.ReactNode }) => (
      <a href={href} data-router="yes" {...rest}>
        {children}
      </a>
    );
    render(
      <UiProvider components={{ Link }}>
        <Pagination
          pageCount={5}
          defaultPage={2}
          onPageChange={onPageChange}
          getHref={(p) => `#page-${p}`}
        />
      </UiProvider>,
    );
    const link = screen.getByRole("link", { name: "Page 3" });
    expect(link.getAttribute("href")).toBe("#page-3");
    expect(link.dataset["router"]).toBe("yes");
    expect(screen.getByRole("link", { name: "Page 2" }).getAttribute("aria-current")).toBe("page");
    await userEvent.click(link);
    expect(onPageChange).toHaveBeenCalledWith(3);
  });

  it("uses translated labels", () => {
    render(
      <Pagination
        pageCount={3}
        labels={{
          nav: "Paginering",
          previous: "Vorige pagina",
          next: "Volgende pagina",
          page: (n) => `Pagina ${n}`,
        }}
      />,
    );
    expect(screen.getByRole("navigation", { name: "Paginering" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Pagina 2" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Volgende pagina" })).toBeTruthy();
  });

  it("hides the ellipsis from assistive technology", () => {
    render(<Pagination pageCount={20} defaultPage={10} />);
    const ellipses = document.querySelectorAll('[data-slot="pagination-ellipsis"]');
    expect(ellipses).toHaveLength(2);
    ellipses.forEach((el) => expect(el.getAttribute("aria-hidden")).toBe("true"));
  });

  it("opens the page size list inside the container, within its theme", async () => {
    renderInDark((container) => (
      <Pagination pageCount={5} pageSizeOptions={[10, 25]} container={container} />
    ));
    await userEvent.click(screen.getByRole("combobox", { name: "Rows per page" }));
    expect(themeOf(await screen.findByRole("listbox"))).toBe("dark");
  });
});

describe("keyboard", () => {
  it("tabs through previous, every page and next, skipping the disabled previous", async () => {
    render(<Pagination pageCount={3} />);
    await userEvent.tab();
    expect(document.activeElement?.getAttribute("aria-label")).toBe("Page 1");
    await userEvent.tab();
    await userEvent.tab();
    expect(document.activeElement?.getAttribute("aria-label")).toBe("Page 3");
    await userEvent.tab();
    expect(document.activeElement?.getAttribute("aria-label")).toBe("Next page");
  });

  it("selects the focused page with Enter and Space", async () => {
    const onPageChange = vi.fn();
    render(<Pagination pageCount={5} onPageChange={onPageChange} />);
    screen.getByRole("button", { name: "Page 3" }).focus();
    await userEvent.keyboard("{Enter}");
    screen.getByRole("button", { name: "Page 5" }).focus();
    await userEvent.keyboard(" ");
    expect(onPageChange.mock.calls).toEqual([[3], [5]]);
  });
});

describe("axe", () => {
  it("has no violations as buttons or as links", async () => {
    const { container } = render(
      <>
        <Pagination pageCount={20} defaultPage={10} aria-label="Orders" />
        <Pagination
          pageCount={5}
          variant="outline"
          aria-label="Articles"
          getHref={(p) => `#${p}`}
        />
      </>,
    );
    expect(await axeViolations(container)).toEqual([]);
  });

  it("flags two navigations with the same name, proving the check can fail", async () => {
    const { container } = render(
      <>
        <Pagination pageCount={3} />
        <Pagination pageCount={3} />
      </>,
    );
    expect((await axeViolations(container)).join()).toContain("landmark-unique");
  });
});

// The page size select is the "Pagination gains a page size select" ask; without pageSizeOptions nothing changes.
describe("page size", () => {
  it("shows no select unless pageSizeOptions is given", () => {
    render(<Pagination pageCount={5} />);
    expect(screen.queryByRole("combobox")).toBeNull();
  });

  it("offers the sizes, starts on the first one and reports a choice", async () => {
    const onPageSizeChange = vi.fn();
    render(
      <Pagination
        pageCount={8}
        pageSizeOptions={[10, 25, 50]}
        onPageSizeChange={onPageSizeChange}
      />,
    );
    const select = screen.getByRole("combobox", { name: /Rows per page/ });
    expect(select.textContent).toContain("10");
    await userEvent.click(select);
    await userEvent.click(await screen.findByRole("option", { name: "25" }));
    expect(onPageSizeChange).toHaveBeenCalledWith(25);
    expect(screen.getByRole("combobox", { name: /Rows per page/ }).textContent).toContain("25");
  });

  it("returns to page 1 when the size changes", async () => {
    const onPageChange = vi.fn();
    render(
      <Pagination
        pageCount={8}
        defaultPage={4}
        onPageChange={onPageChange}
        pageSizeOptions={[10, 25]}
      />,
    );
    await userEvent.click(screen.getByRole("combobox", { name: /Rows per page/ }));
    await userEvent.click(await screen.findByRole("option", { name: "25" }));
    expect(onPageChange).toHaveBeenCalledWith(1);
    expect(screen.getByRole("button", { name: "Page 1" }).getAttribute("aria-current")).toBe(
      "page",
    );
  });

  it("stays on the parent's size until the parent changes it (controlled)", async () => {
    const onPageSizeChange = vi.fn();
    render(
      <Pagination
        pageCount={8}
        pageSize={10}
        pageSizeOptions={[10, 25]}
        onPageSizeChange={onPageSizeChange}
      />,
    );
    await userEvent.click(screen.getByRole("combobox", { name: /Rows per page/ }));
    await userEvent.click(await screen.findByRole("option", { name: "25" }));
    expect(onPageSizeChange).toHaveBeenCalledWith(25);
    expect(screen.getByRole("combobox", { name: /Rows per page/ }).textContent).toContain("10");
  });

  it("selects with the keyboard and uses translated words", async () => {
    render(
      <Pagination
        pageCount={8}
        pageSizeOptions={[10, 25]}
        labels={{ pageSize: "Rijen per pagina" }}
      />,
    );
    const select = screen.getByRole("combobox", { name: /Rijen per pagina/ });
    select.focus();
    await userEvent.keyboard("{Enter}");
    await screen.findByRole("listbox");
    await userEvent.keyboard("{ArrowDown}{Enter}");
    expect(screen.getByRole("combobox", { name: /Rijen per pagina/ }).textContent).toContain("25");
  });

  it("has no axe violations with the select shown", async () => {
    const { container } = render(<Pagination pageCount={8} pageSizeOptions={[10, 25, 50]} />);
    expect(await axeViolations(container)).toEqual([]);
  });
});
