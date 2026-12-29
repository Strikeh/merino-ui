import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { axeViolations, describeContract } from "../../contract/harness";
import { SearchField } from "./search-field";

describeContract({
  slot: "search-field",
  passthrough: (container) => container.querySelector("input"),
  render: (props) => <SearchField label="Search projects" {...props} />,
});

describe("interaction", () => {
  it("is a search box named by its label, even with the label hidden", () => {
    render(<SearchField label="Search projects" />);
    expect(screen.getByRole("searchbox", { name: "Search projects" })).toBeTruthy();
  });

  it("shows the clear button only once there is text", async () => {
    render(<SearchField label="Search projects" />);
    expect(screen.queryByRole("button", { name: "Clear search" })).toBeNull();
    await userEvent.type(screen.getByRole("searchbox"), "inv");
    expect(screen.getByRole("button", { name: "Clear search" })).toBeTruthy();
  });

  it("clears the text, reports it, and returns focus to the field", async () => {
    const onValueChange = vi.fn();
    const onClear = vi.fn();
    render(
      <SearchField
        label="Search projects"
        defaultValue="invoices"
        onValueChange={onValueChange}
        onClear={onClear}
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: "Clear search" }));
    const input = screen.getByRole<HTMLInputElement>("searchbox");
    expect(input.value).toBe("");
    expect(onValueChange).toHaveBeenLastCalledWith("");
    expect(onClear).toHaveBeenCalledTimes(1);
    expect(document.activeElement).toBe(input);
    expect(screen.queryByRole("button", { name: "Clear search" })).toBeNull();
  });

  it("works controlled: the parent owns the value", async () => {
    function Controlled() {
      const [value, setValue] = useState("");
      return (
        <SearchField
          label="Search"
          value={value}
          onValueChange={(v) => setValue(v.toUpperCase())}
        />
      );
    }
    render(<Controlled />);
    await userEvent.type(screen.getByRole("searchbox"), "ab");
    expect(screen.getByRole<HTMLInputElement>("searchbox").value).toBe("AB");
  });

  it("draws a key hint while empty and removes it with the first character", async () => {
    render(<SearchField label="Search" shortcut="/" />);
    expect(document.querySelector('[data-slot="search-field-hint"]')?.textContent).toBe("/");
    await userEvent.type(screen.getByRole("searchbox"), "a");
    expect(document.querySelector('[data-slot="search-field-hint"]')).toBeNull();
  });

  it("shows the label above the field only when asked", () => {
    const { container, rerender } = render(<SearchField label="Search projects" />);
    expect(container.querySelector('[data-slot="search-field-label"]')?.className).toContain(
      "sr-only",
    );
    rerender(<SearchField label="Search projects" showLabel />);
    expect(container.querySelector('[data-slot="search-field-label"]')?.className).not.toContain(
      "sr-only",
    );
  });
});

describe("keyboard", () => {
  it("focuses the field when the shortcut key is pressed anywhere on the page", async () => {
    render(
      <>
        <SearchField label="Search" shortcut="/" />
        <button type="button">Elsewhere</button>
      </>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Elsewhere" }));
    await userEvent.keyboard("/");
    expect(document.activeElement).toBe(screen.getByRole("searchbox"));
    expect(screen.getByRole<HTMLInputElement>("searchbox").value).toBe("");
  });

  it("leaves the key alone while a person types in another field", async () => {
    render(
      <>
        <SearchField label="Search" shortcut="/" />
        <input aria-label="Notes" />
      </>,
    );
    await userEvent.click(screen.getByRole("textbox", { name: "Notes" }));
    await userEvent.keyboard("a/b");
    expect(screen.getByRole<HTMLInputElement>("textbox", { name: "Notes" }).value).toBe("a/b");
  });

  it("ignores the shortcut while disabled", async () => {
    render(
      <>
        <SearchField label="Search" shortcut="/" disabled />
        <button type="button">Elsewhere</button>
      </>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Elsewhere" }));
    await userEvent.keyboard("/");
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Elsewhere" }));
  });

  it("ignores the shortcut with Ctrl held", async () => {
    render(
      <>
        <SearchField label="Search" shortcut="/" />
        <button type="button">Elsewhere</button>
      </>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Elsewhere" }));
    await userEvent.keyboard("{Control>}/{/Control}");
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Elsewhere" }));
  });

  it("tabs from the field to the clear button and presses it with Enter", async () => {
    render(<SearchField label="Search" defaultValue="abc" />);
    await userEvent.tab();
    expect(document.activeElement).toBe(screen.getByRole("searchbox"));
    await userEvent.tab();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Clear search" }));
    await userEvent.keyboard("{Enter}");
    expect(screen.getByRole<HTMLInputElement>("searchbox").value).toBe("");
  });
});

describe("axe", () => {
  it("has no violations empty with a hint, filled, and disabled", async () => {
    const { container } = render(
      <div>
        <SearchField label="Search projects" shortcut="/" description="Press / to search." />
        <SearchField label="Search people" defaultValue="Ada" showLabel />
        <SearchField label="Search files" disabled />
      </div>,
    );
    expect(await axeViolations(container)).toEqual([]);
  });

  it("flags a clear button with no name, proving the check can fail", async () => {
    const { container } = render(<SearchField label="Search" defaultValue="a" clearLabel="" />);
    expect((await axeViolations(container)).join()).toContain("button-name");
  });
});
