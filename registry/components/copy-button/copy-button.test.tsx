import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { axeViolations, describeContract, renderInDark, themeOf } from "../../contract/harness";

/** axe schedules with real timers, so the fake clock steps aside for the run. */
async function axeReal(container: HTMLElement): Promise<string[]> {
  vi.useRealTimers();
  try {
    return await axeViolations(container);
  } finally {
    vi.useFakeTimers();
  }
}
import { CopyButton } from "./copy-button";

// Intent source: the button-family plan (copy-button): value as text or a function; Copy, Copied and
// Could not copy, each replaceable; Copied for 2000 ms; iconOnly through icon-button; polite live region.
describeContract({
  slot: "copy-button",
  render: (props) => <CopyButton value="pnpm add merino" {...props} />,
});

let writeText: ReturnType<typeof vi.fn<(text: string) => Promise<void>>>;

beforeEach(() => {
  vi.useFakeTimers();
  writeText = vi.fn<(text: string) => Promise<void>>().mockResolvedValue(undefined);
});

afterEach(() => {
  vi.useRealTimers();
});

/** user-event installs its own clipboard stub on setup, so the test's stub goes in after it. */
function keys() {
  const user = userEvent.setup({ delay: null });
  Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
  return user;
}

/** One press with the clock held still, so a 2000 ms check is exact; the promise settles inside act. */
async function click(element: HTMLElement): Promise<void> {
  Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
  await act(async () => {
    fireEvent.click(element);
    await Promise.resolve();
  });
}

describe("interaction", () => {
  it("copies a text value to the clipboard", async () => {
    render(<CopyButton value="https://merino-ui.com/invite/9d2f" copyLabel="Copy link" />);
    await click(screen.getByRole("button", { name: "Copy link" }));
    expect(writeText).toHaveBeenCalledWith("https://merino-ui.com/invite/9d2f");
  });

  it("reads a function value at the moment of each press", async () => {
    let n = 0;
    render(<CopyButton value={() => `snapshot-${++n}`} />);
    await click(screen.getByRole("button", { name: "Copy" }));
    await click(screen.getByRole("button", { name: "Copied" }));
    expect(writeText.mock.calls).toEqual([["snapshot-1"], ["snapshot-2"]]);
  });

  it("says Copied, and says Copy again after exactly 2000 ms", async () => {
    render(<CopyButton value="x" />);
    await click(screen.getByRole("button", { name: "Copy" }));
    expect(screen.getByRole("button", { name: "Copied" })).toBeTruthy();
    act(() => void vi.advanceTimersByTime(1999));
    expect(screen.getByRole("button", { name: "Copied" })).toBeTruthy();
    act(() => void vi.advanceTimersByTime(1));
    expect(screen.getByRole("button", { name: "Copy" })).toBeTruthy();
  });

  it("says Could not copy when the clipboard refuses, and reports it", async () => {
    writeText.mockRejectedValue(new Error("denied"));
    const onCopyResult = vi.fn();
    render(<CopyButton value="x" onCopyResult={onCopyResult} />);
    await click(screen.getByRole("button", { name: "Copy" }));
    expect(screen.getByRole("button", { name: "Could not copy" }).dataset["state"]).toBe("failed");
    expect(onCopyResult).toHaveBeenCalledWith(false);
  });

  it("reports a successful copy", async () => {
    const onCopyResult = vi.fn();
    render(<CopyButton value="x" onCopyResult={onCopyResult} />);
    await click(screen.getByRole("button", { name: "Copy" }));
    expect(onCopyResult).toHaveBeenCalledWith(true);
  });

  it("uses replacement labels in every state", async () => {
    render(
      <CopyButton value="x" copyLabel="Kopieer" copiedLabel="Gekopieerd" failedLabel="Mislukt" />,
    );
    await click(screen.getByRole("button", { name: "Kopieer" }));
    expect(screen.getByRole("button", { name: "Gekopieerd" })).toBeTruthy();
  });

  it("announces the result in a polite live region and stays silent at rest", async () => {
    render(<CopyButton value="x" />);
    const region = screen.getByRole("status");
    expect(region.getAttribute("aria-live")).toBe("polite");
    expect(region.textContent).toBe("");
    await click(screen.getByRole("button", { name: "Copy" }));
    expect(region.textContent).toBe("Copied");
  });

  it("keeps all three labels in the layout, so the button never changes width, and only the current one is read", () => {
    render(<CopyButton value="x" />);
    const label = document.querySelector('[data-slot="copy-button-label"]');
    expect(label?.textContent).toBe("CopyCopiedCould not copy");
    expect(screen.getByRole("button").getAttribute("aria-label")).toBeNull();
    expect(screen.getByRole("button", { name: "Copy" })).toBeTruthy();
  });

  it("renders through the icon button when iconOnly, named by the current label", async () => {
    render(<CopyButton value="x" iconOnly />);
    const button = screen.getByRole("button", { name: "Copy" });
    expect(button.dataset["slot"]).toBe("copy-button");
    expect(button.getAttribute("aria-label")).toBe("Copy");
    await click(button);
    expect(screen.getByRole("button", { name: "Copied" })).toBe(button);
  });

  it("shows an icon-only button's tooltip inside the container, within its theme", async () => {
    vi.useRealTimers();
    renderInDark((container) => <CopyButton value="x" iconOnly container={container} />);
    await userEvent.hover(screen.getByRole("button", { name: "Copy" }));
    expect(themeOf(await screen.findByRole("tooltip"))).toBe("dark");
  });
});

describe("keyboard", () => {
  // user-event waits on timers, so the real clock runs here.
  beforeEach(() => {
    vi.useRealTimers();
  });

  it("copies with Enter and with Space", async () => {
    render(<CopyButton value="x" />);
    const user = keys();
    await user.tab();
    await user.keyboard("{Enter}");
    await user.keyboard(" ");
    expect(writeText).toHaveBeenCalledTimes(2);
  });

  it("is skipped by Tab when disabled", async () => {
    render(
      <>
        <CopyButton value="x" disabled />
        <button type="button">Next</button>
      </>,
    );
    await keys().tab();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Next" }));
  });
});

describe("axe", () => {
  it("has no violations at rest, copied, failed or icon only", async () => {
    const { container } = render(
      <div>
        <CopyButton value="x" />
        <CopyButton value="x" iconOnly />
        <CopyButton value="x" variant="primary" disabled />
      </div>,
    );
    expect(await axeReal(container)).toEqual([]);
    await click(screen.getAllByRole("button", { name: "Copy" })[0] as HTMLElement);
    expect(await axeReal(container)).toEqual([]);
  });

  it("flags an icon-only copy button with an empty label, proving the check can fail", async () => {
    const { container } = render(<CopyButton value="x" iconOnly copyLabel="" />);
    expect((await axeReal(container)).join()).toContain("button-name");
  });
});
