import { act, render, screen } from "@testing-library/react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { axeViolations, describeContract } from "../../contract/harness";
import { Kbd } from "./kbd";

describeContract({
  slot: "kbd",
  render: (props) => <Kbd {...props}>Esc</Kbd>,
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("interaction", () => {
  it("draws one cap for a single key", () => {
    const { container } = render(<Kbd>Esc</Kbd>);
    expect(container.querySelectorAll("kbd")).toHaveLength(1);
    expect(container.textContent).toBe("Esc");
  });

  // The plan's ask: combinations such as Ctrl K, one cap per key.
  it("draws a nested cap per key for a combination", () => {
    const { container } = render(<Kbd keys={["Ctrl", "Shift", "P"]} />);
    const caps = [...container.querySelectorAll('[data-slot="kbd-key"]')];
    expect(caps.map((cap) => cap.textContent)).toEqual(["Ctrl", "Shift", "P"]);
    expect(caps.every((cap) => cap.tagName === "KBD")).toBe(true);
  });
});

// Intent: the ask for Mac shortcuts beside the Windows ones: ⌘ ⌥ ⇧ ⌃ on a Mac, Ctrl, Alt and Shift
// elsewhere, picked for the device, with a way to force one.
describe("Mac and Windows keys", () => {
  const onDevice = (platform: string) =>
    vi.stubGlobal("navigator", { ...navigator, platform, userAgent: "" });
  const seen = (container: Element) => {
    const copy = container.cloneNode(true) as Element;
    for (const spoken of copy.querySelectorAll(".sr-only")) spoken.remove();
    return copy.textContent;
  };
  const read = (container: Element) => {
    const copy = container.cloneNode(true) as Element;
    for (const symbol of copy.querySelectorAll('[aria-hidden="true"]')) symbol.remove();
    return copy.textContent;
  };

  it.each([
    ["Win32", "CtrlCtrlAltShiftP"],
    ["Linux x86_64", "CtrlCtrlAltShiftP"],
    ["MacIntel", "⌘⌃⌥⇧P"],
    ["iPhone", "⌘⌃⌥⇧P"],
  ])("draws the keys of the device: %s", (device, drawn) => {
    onDevice(device);
    const { container } = render(<Kbd keys={["Mod", "Ctrl", "Alt", "Shift", "P"]} />);
    expect(seen(container)).toBe(drawn);
  });

  it("draws the keys it is told to on any device", () => {
    onDevice("MacIntel");
    const windows = render(<Kbd platform="windows" keys="Mod Alt K" />);
    expect(seen(windows.container)).toBe("CtrlAltK");
    onDevice("Win32");
    const mac = render(<Kbd platform="mac" keys="Mod Alt K" />);
    expect(seen(mac.container)).toBe("⌘⌥K");
  });

  it("follows data-platform on <html> before the device", () => {
    onDevice("Win32");
    document.documentElement.dataset["platform"] = "mac";
    const { container } = render(<Kbd keys="Mod K" />);
    delete document.documentElement.dataset["platform"];
    expect(seen(container)).toBe("⌘K");
  });

  it("names the Mac symbols for a screen reader", () => {
    const { container } = render(
      <Kbd platform="mac" variant="plain" keys="Ctrl Alt Shift Mod P" />,
    );
    expect(read(container)).toBe("Control Option Shift Command P");
  });

  it("writes a plain shortcut as each system does", () => {
    const text = (platform: "mac" | "windows", keys: string) =>
      seen(render(<Kbd variant="plain" platform={platform} keys={keys} />).container);
    expect(text("mac", "Shift Mod P")).toBe("⇧⌘P");
    expect(text("windows", "Mod Shift P")).toBe("Ctrl Shift P");
    expect(text("mac", "G D")).toBe("G D");
  });

  it("hydrates on a Mac without a mismatch and leaves only the Mac keys", async () => {
    const page = <Kbd keys="Mod K" />;
    const host = document.createElement("div");
    host.innerHTML = renderToString(page);
    document.body.append(host);
    onDevice("MacIntel");
    const problems: unknown[] = [];
    const root = await act(() =>
      Promise.resolve(
        hydrateRoot(host, page, { onRecoverableError: (error) => problems.push(error) }),
      ),
    );
    expect(problems).toEqual([]);
    expect(seen(host)).toBe("⌘K");
    act(() => root.unmount());
    host.remove();
  });
});

describe("keyboard", () => {
  it("is not a tab stop, because it only names a key", () => {
    render(
      <>
        <Kbd keys={["Ctrl", "K"]} />
        <button type="button">Search</button>
      </>,
    );
    expect(screen.getByRole("button").tabIndex).toBe(0);
    for (const cap of document.querySelectorAll("kbd")) expect(cap.tabIndex).toBe(-1);
  });
});

describe("axe", () => {
  it("has no violations for a key and a combination in text", async () => {
    const { container } = render(
      <p>
        Press <Kbd>/</Kbd> or <Kbd keys={["Mod", "K"]} /> to search
      </p>,
    );
    expect(await axeViolations(container)).toEqual([]);
  });

  it("flags a symbol cap turned into an unnamed image, proving the check can fail", async () => {
    const { container } = render(<Kbd role="img">⌘</Kbd>);
    expect((await axeViolations(container)).join()).toContain("role-img-alt");
  });
});
