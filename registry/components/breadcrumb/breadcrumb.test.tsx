import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useRef } from "react";
import { describe, expect, it } from "vitest";
import { UiProvider } from "@merino-ui/core";
import { axeViolations, describeContract } from "../../contract/harness";
import { Breadcrumb, type BreadcrumbItem } from "./breadcrumb";

const short: BreadcrumbItem[] = [
  { label: "Projects", href: "/projects" },
  { label: "Harbour redesign", href: "/projects/harbour" },
  { label: "Brand assets" },
];

const long: BreadcrumbItem[] = [
  { label: "Documents", href: "/documents" },
  { label: "Clients", href: "/clients" },
  { label: "Northwind", href: "/northwind" },
  { label: "2026", href: "/2026" },
  { label: "Contracts", href: "/contracts" },
  { label: "Renewal draft" },
];

describeContract({
  slot: "breadcrumb",
  render: (props) => <Breadcrumb items={short} {...props} />,
});

// Intent: the spec's "a nav with a label; the current page has aria-current=page".
describe("interaction", () => {
  it("is a navigation landmark named Breadcrumb that holds an ordered list of the steps", () => {
    render(<Breadcrumb items={short} />);
    const nav = screen.getByRole("navigation", { name: "Breadcrumb" });
    const items = within(within(nav).getByRole("list")).queryAllByRole("listitem");
    expect(items.filter((li) => li.dataset["slot"] === "breadcrumb-item")).toHaveLength(3);
  });

  it("takes another name for the landmark", () => {
    render(<Breadcrumb items={short} aria-label="Project location" />);
    expect(screen.getByRole("navigation", { name: "Project location" })).toBeTruthy();
  });

  it("links every step but the last, which is the current page", () => {
    render(<Breadcrumb items={short} />);
    expect(screen.getAllByRole("link").map((a) => a.getAttribute("href"))).toEqual([
      "/projects",
      "/projects/harbour",
    ]);
    const current = screen.getByText("Brand assets");
    expect(current.getAttribute("aria-current")).toBe("page");
    expect(current.closest("a")).toBeNull();
  });

  it("marks only the last step as the current page", () => {
    const { container } = render(<Breadcrumb items={short} />);
    expect(container.querySelectorAll('[aria-current="page"]')).toHaveLength(1);
  });

  it("hides the separators from assistive technology and takes another one", () => {
    const { container } = render(<Breadcrumb items={short} separator="/" />);
    const separators = container.querySelectorAll('[data-slot="breadcrumb-separator"]');
    expect(separators).toHaveLength(2);
    for (const separator of separators) {
      expect(separator.getAttribute("aria-hidden")).toBe("true");
      expect(separator.textContent).toBe("/");
    }
  });

  it("links through the UiProvider link component", () => {
    render(
      <UiProvider
        components={{
          Link: ({ href, children, ...rest }) => (
            <a href={`/app${href}`} {...rest}>
              {children}
            </a>
          ),
        }}
      >
        <Breadcrumb items={short} />
      </UiProvider>,
    );
    expect(screen.getAllByRole("link")[0]!.getAttribute("href")).toBe("/app/projects");
  });
});

describe("folding", () => {
  it("shows the whole trail when it fits maxItems", () => {
    render(<Breadcrumb items={short} maxItems={3} />);
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.getAllByRole("link")).toHaveLength(2);
  });

  it("keeps the first step and the last ones and folds the middle into a menu button", () => {
    render(<Breadcrumb items={long} />);
    expect(screen.getAllByRole("link").map((a) => a.textContent)).toEqual([
      "Documents",
      "Contracts",
    ]);
    expect(screen.getByText("Renewal draft")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Show 3 more steps" })).toBeTruthy();
  });

  it("folds more of the trail with a lower maxItems", () => {
    render(<Breadcrumb items={long} maxItems={3} />);
    expect(screen.getAllByRole("link").map((a) => a.textContent)).toEqual(["Documents"]);
    expect(screen.getByRole("button", { name: "Show 4 more steps" })).toBeTruthy();
  });

  it("lists the folded steps as links in the menu", async () => {
    render(<Breadcrumb items={long} />);
    await userEvent.click(screen.getByRole("button", { name: "Show 3 more steps" }));
    await screen.findByRole("menu");
    const entries = screen.getAllByRole("menuitem");
    expect(entries.map((e) => e.textContent)).toEqual(["Clients", "Northwind", "2026"]);
    expect(entries.map((e) => e.getAttribute("href"))).toEqual(["/clients", "/northwind", "/2026"]);
  });

  // The contract's Portals row: a theme set on part of a page reaches an overlay through container.
  it("opens the menu inside the container, within its theme", async () => {
    function Themed() {
      const section = useRef<HTMLElement>(null);
      return (
        <section ref={section} data-theme="dark">
          <Breadcrumb items={long} container={section} />
        </section>
      );
    }
    render(<Themed />);
    await userEvent.click(screen.getByRole("button", { name: "Show 3 more steps" }));
    const menu = await screen.findByRole("menu");
    expect(menu.closest("[data-theme]")?.getAttribute("data-theme")).toBe("dark");
  });

  it("uses translated words for the landmark and the menu button", () => {
    render(
      <Breadcrumb
        items={long}
        labels={{ nav: "Fil d’Ariane", more: (n) => `Afficher ${n} niveaux` }}
      />,
    );
    expect(screen.getByRole("navigation", { name: "Fil d’Ariane" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Afficher 3 niveaux" })).toBeTruthy();
  });
});

describe("keyboard", () => {
  it("tabs through the links and the menu button in trail order, skipping the current page", async () => {
    render(<Breadcrumb items={long} />);
    await userEvent.tab();
    expect(document.activeElement).toBe(screen.getByRole("link", { name: "Documents" }));
    await userEvent.tab();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Show 3 more steps" }));
    await userEvent.tab();
    expect(document.activeElement).toBe(screen.getByRole("link", { name: "Contracts" }));
    await userEvent.tab();
    expect(document.activeElement).toBe(document.body);
  });

  it("opens the menu with Enter, moves with the arrows and closes with Escape", async () => {
    render(<Breadcrumb items={long} />);
    const button = screen.getByRole("button", { name: "Show 3 more steps" });
    button.focus();
    await userEvent.keyboard("[Enter]");
    await screen.findByRole("menu");
    await userEvent.keyboard("{ArrowDown}");
    expect(document.activeElement?.textContent).toBe("Northwind");
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("menu")).toBeNull();
  });
});

describe("axe", () => {
  it("has no violations for a short trail, a folded trail and an open menu", async () => {
    const view = render(
      <>
        <Breadcrumb items={short} aria-label="Short" />
        <Breadcrumb items={long} aria-label="Long" />
      </>,
    );
    expect(await axeViolations(view.container)).toEqual([]);
    await userEvent.click(screen.getByRole("button", { name: "Show 3 more steps" }));
    await screen.findByRole("menu");
    expect(await axeViolations(document.body)).toEqual([]);
  });

  it("flags a menu button without a name, proving the check can fail", async () => {
    const { container } = render(<Breadcrumb items={long} labels={{ more: () => "" }} />);
    expect((await axeViolations(container)).join()).toContain("button-name");
  });
});
