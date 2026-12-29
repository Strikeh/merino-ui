import { act, render, renderHook, screen, waitFor } from "@testing-library/react";
import { createRef, type Ref } from "react";
import { describe, expect, it, vi } from "vitest";
import {
  useControllableState,
  useElementDirection,
  usePrefersReducedMotion,
} from "../src/index.js";

describe("useControllableState", () => {
  it("updates itself and reports changes when uncontrolled", () => {
    const onChange = vi.fn();
    const { result } = renderHook(() => useControllableState({ defaultValue: 1, onChange }));
    act(() => result.current[1](2));
    expect(result.current[0]).toBe(2);
    expect(onChange).toHaveBeenCalledExactlyOnceWith(2);
  });

  it("only reports the change when controlled, leaving the value to the parent", () => {
    const onChange = vi.fn();
    const { result } = renderHook(() =>
      useControllableState({ value: 1, defaultValue: 0, onChange }),
    );
    act(() => result.current[1](5));
    expect(result.current[0]).toBe(1);
    expect(onChange).toHaveBeenCalledExactlyOnceWith(5);
  });
});

describe("usePrefersReducedMotion", () => {
  it("reads the media query", () => {
    window.matchMedia = ((query: string) => ({
      matches: query.includes("reduce"),
      addEventListener: () => {},
      removeEventListener: () => {},
    })) as unknown as typeof window.matchMedia;
    const { result } = renderHook(() => usePrefersReducedMotion());
    expect(result.current).toBe(true);
  });

  // Intent (review, chosen by the project owner): components share this hook, so it must not throw
  // where matchMedia is missing, as in jsdom, and reads that as no request for less motion.
  it("reads no request for less motion where matchMedia is missing", () => {
    const saved = Object.getOwnPropertyDescriptor(window, "matchMedia");
    Reflect.deleteProperty(window, "matchMedia");
    try {
      const { result } = renderHook(() => usePrefersReducedMotion());
      expect(result.current).toBe(false);
    } finally {
      if (saved) Object.defineProperty(window, "matchMedia", saved);
    }
  });
});

// jsdom gives an element the direction of its own dir attribute only, so every case sets it there. The
// browser tests in right-to-left.spec.ts cover a direction that comes from the page.
describe("useElementDirection", () => {
  function Probe({ inherited, dir }: { inherited: "ltr" | "rtl"; dir?: "ltr" | "rtl" }) {
    const [direction, ref] = useElementDirection(inherited);
    return (
      <p ref={ref} dir={dir}>
        {direction}
      </p>
    );
  }

  it("reads the element's own direction, whatever Base UI was told", () => {
    render(<Probe inherited="ltr" dir="rtl" />);
    expect(screen.getByRole("paragraph").textContent).toBe("rtl");
  });

  it("follows a dir attribute that changes later", async () => {
    render(<Probe inherited="ltr" dir="rtl" />);
    const element = screen.getByRole("paragraph");
    element.dir = "ltr";
    await waitFor(() => expect(element.textContent).toBe("ltr"));
  });

  it("keeps the given direction where the element's own cannot be read", () => {
    render(<Probe inherited="rtl" />);
    expect(screen.getByRole("paragraph").textContent).toBe("rtl");
  });

  // Intent: an item that hands its caller's ref to this hook still gives the caller the element, and
  // takes it back when the element goes, as React itself does for each kind of ref.
  describe("with the caller's own ref", () => {
    function Passing({ given }: { given: Ref<HTMLParagraphElement> }) {
      const [direction, ref] = useElementDirection("ltr", given);
      return (
        <p ref={ref} dir="rtl">
          {direction}
        </p>
      );
    }

    it("fills a ref object and empties it again", () => {
      const given = createRef<HTMLParagraphElement>();
      const { unmount } = render(<Passing given={given} />);
      expect(given.current?.textContent).toBe("rtl");
      unmount();
      expect(given.current).toBeNull();
    });

    it("calls a ref function with the element and then with null", () => {
      const given = vi.fn<(element: HTMLParagraphElement | null) => void>();
      const { unmount } = render(<Passing given={given} />);
      const element = screen.getByRole("paragraph");
      expect(given.mock.calls).toEqual([[element]]);
      unmount();
      expect(given.mock.calls).toEqual([[element], [null]]);
    });

    it("runs the clean-up a ref function returned instead of calling it with null", () => {
      const cleanUp = vi.fn();
      const given = vi.fn(() => cleanUp);
      const { unmount } = render(<Passing given={given} />);
      expect(cleanUp).not.toHaveBeenCalled();
      unmount();
      expect(cleanUp).toHaveBeenCalledOnce();
      expect(given).toHaveBeenCalledOnce();
    });
  });
});
