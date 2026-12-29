import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { axeViolations, describeContract, renderInDark, themeOf } from "../../contract/harness";
import { ThemeToggle, type ThemeChoice } from "./theme-toggle";

// Intent source: the button-family plan (theme-toggle): look segmented, icons or cycle; system,
// light, dark; storageKey merino-theme; sets data-theme on html; follows the system under system.
describeContract({
  slot: "theme-toggle",
  composable: false,
  render: (props) => <ThemeToggle storageKey={null} {...props} />,
});

afterEach(() => {
  window.localStorage.clear();
  document.documentElement.removeAttribute("data-theme");
});

const html = document.documentElement;

describe("interaction", () => {
  it("sets data-theme on the html element and remembers the choice under merino-theme", async () => {
    render(<ThemeToggle />);
    await userEvent.click(screen.getByRole("button", { name: "Dark" }));
    expect(html.getAttribute("data-theme")).toBe("dark");
    expect(window.localStorage.getItem("merino-theme")).toBe("dark");
    await userEvent.click(screen.getByRole("button", { name: "Light" }));
    expect(html.getAttribute("data-theme")).toBe("light");
  });

  it("removes data-theme under system, so the foundation follows the system setting", async () => {
    html.setAttribute("data-theme", "dark");
    render(<ThemeToggle defaultValue="dark" storageKey={null} />);
    await userEvent.click(screen.getByRole("button", { name: "System" }));
    expect(html.hasAttribute("data-theme")).toBe(false);
  });

  it("restores a stored choice after mount", async () => {
    window.localStorage.setItem("merino-theme", "dark");
    render(<ThemeToggle />);
    await waitFor(() => expect(html.getAttribute("data-theme")).toBe("dark"));
    expect(screen.getByRole("button", { name: "Dark" }).getAttribute("aria-pressed")).toBe("true");
  });

  it("ignores a stored value that is not a theme", async () => {
    window.localStorage.setItem("merino-theme", "purple");
    render(<ThemeToggle />);
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "System" }).getAttribute("aria-pressed")).toBe(
        "true",
      ),
    );
    expect(html.hasAttribute("data-theme")).toBe(false);
  });

  it("uses another storage key, and none when the key is null", async () => {
    const { unmount } = render(<ThemeToggle storageKey="site-theme" />);
    await userEvent.click(screen.getByRole("button", { name: "Dark" }));
    expect(window.localStorage.getItem("site-theme")).toBe("dark");
    expect(window.localStorage.getItem("merino-theme")).toBeNull();
    unmount();
    window.localStorage.clear();
    render(<ThemeToggle storageKey={null} />);
    await userEvent.click(screen.getByRole("button", { name: "Light" }));
    expect(window.localStorage.length).toBe(0);
  });

  it("themes a given element instead of the page", async () => {
    const panel = document.createElement("div");
    document.body.append(panel);
    render(<ThemeToggle target={panel} storageKey={null} />);
    await userEvent.click(screen.getByRole("button", { name: "Dark" }));
    expect(panel.getAttribute("data-theme")).toBe("dark");
    expect(html.hasAttribute("data-theme")).toBe(false);
    panel.remove();
  });

  it("leaves the page alone while the target is null", async () => {
    html.setAttribute("data-theme", "dark");
    render(<ThemeToggle target={null} storageKey={null} />);
    await waitFor(() => expect(screen.getByRole("group", { name: "Theme" })).toBeTruthy());
    expect(html.getAttribute("data-theme")).toBe("dark");
  });

  it("follows the parent's value while controlled and reports a pick", async () => {
    const onValueChange = vi.fn();
    render(<ThemeToggle value="light" onValueChange={onValueChange} storageKey={null} />);
    await waitFor(() => expect(html.getAttribute("data-theme")).toBe("light"));
    await userEvent.click(screen.getByRole("button", { name: "Dark" }));
    expect(onValueChange).toHaveBeenCalledWith("dark");
    expect(html.getAttribute("data-theme")).toBe("light");
  });

  it("keeps the pressed choice when it is pressed again", async () => {
    render(<ThemeToggle defaultValue="dark" storageKey={null} />);
    await userEvent.click(screen.getByRole("button", { name: "Dark" }));
    expect(screen.getByRole("button", { name: "Dark" }).getAttribute("aria-pressed")).toBe("true");
    expect(html.getAttribute("data-theme")).toBe("dark");
  });

  it("segmented shows the three names; icons shows the same three as icon-only toggles", () => {
    const { unmount } = render(<ThemeToggle look="segmented" storageKey={null} />);
    expect(screen.getByRole("group", { name: "Theme" }).textContent).toBe("SystemLightDark");
    unmount();
    render(<ThemeToggle look="icons" storageKey={null} />);
    const group = screen.getByRole("group", { name: "Theme" });
    expect(group.textContent).toBe("");
    expect(screen.getAllByRole("button").map((b) => b.getAttribute("aria-label"))).toEqual([
      "System",
      "Light",
      "Dark",
    ]);
  });

  it("cycle steps system, light, dark and back, naming the current and the next theme", async () => {
    render(<ThemeToggle look="cycle" storageKey={null} />);
    const names: string[] = [];
    for (let step = 0; step < 4; step += 1) {
      const button = screen.getByRole("button");
      names.push(button.getAttribute("aria-label") ?? "");
      await userEvent.click(button);
    }
    expect(names).toEqual([
      "Theme: System. Switch to light",
      "Theme: Light. Switch to dark",
      "Theme: Dark. Switch to system",
      "Theme: System. Switch to light",
    ]);
    expect(screen.getByRole("status").textContent).toBe("Theme: Light");
  });

  it("works controlled in cycle look", async () => {
    function Controlled() {
      const [value, setValue] = useState<ThemeChoice>("light");
      return <ThemeToggle look="cycle" value={value} onValueChange={setValue} storageKey={null} />;
    }
    render(<Controlled />);
    await userEvent.click(screen.getByRole("button"));
    expect(screen.getByRole("button").getAttribute("aria-label")).toBe(
      "Theme: Dark. Switch to system",
    );
  });

  it("shows the cycle look's tooltip inside the container, within its theme", async () => {
    renderInDark((container) => (
      <ThemeToggle look="cycle" value="light" storageKey={null} container={container} />
    ));
    await userEvent.hover(screen.getByRole("button", { name: "Theme: Light. Switch to dark" }));
    expect(themeOf(await screen.findByRole("tooltip"))).toBe("dark");
  });
});

describe("keyboard", () => {
  it("is one Tab stop in the segmented look, with the arrow keys moving between options", async () => {
    render(
      <>
        <ThemeToggle storageKey={null} />
        <button type="button">After</button>
      </>,
    );
    await userEvent.tab();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "System" }));
    await userEvent.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Light" }));
    await userEvent.keyboard("{Enter}");
    expect(html.getAttribute("data-theme")).toBe("light");
    await userEvent.tab();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "After" }));
  });

  it("steps the cycle button with Enter and with Space", async () => {
    render(<ThemeToggle look="cycle" storageKey={null} />);
    await userEvent.tab();
    await userEvent.keyboard("{Enter}");
    await userEvent.keyboard(" ");
    expect(html.getAttribute("data-theme")).toBe("dark");
  });
});

describe("axe", () => {
  it("has no violations in any look", async () => {
    const { container } = render(
      <div>
        <ThemeToggle look="segmented" storageKey={null} target={null} />
        <ThemeToggle look="icons" storageKey={null} target={null} />
        <ThemeToggle look="cycle" storageKey={null} target={null} />
      </div>,
    );
    expect(await axeViolations(container)).toEqual([]);
  });

  it("flags a cycle button given an empty name, proving the check can fail", async () => {
    const { container } = render(
      <button type="button">
        <svg aria-hidden="true" />
      </button>,
    );
    expect((await axeViolations(container)).join()).toContain("button-name");
  });
});
