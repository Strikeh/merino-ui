import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useRef, useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { axeViolations, describeContract, renderInDark, themeOf } from "../../contract/harness";
import {
  createPasswordRules,
  defaultPasswordRules,
  estimateStrength,
  generatePassword,
  PasswordField,
} from "./password-field";
import { passwordWords } from "./password-words";
import { TooltipProvider } from "../tooltip/tooltip";

describeContract({
  slot: "password-field",
  passthrough: (container) => container.querySelector("input"),
  render: (props) => <PasswordField label="Password" {...props} />,
});

function input(): HTMLInputElement {
  return screen.getByLabelText<HTMLInputElement>("Password", { selector: "input" });
}

function ruleText(container: HTMLElement): string[] {
  return [...container.querySelectorAll('[data-slot="password-field-rule"]')].map(
    (row) => row.textContent ?? "",
  );
}

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("interaction", () => {
  // Intent (the approved plan for this item): the score's typed cases. Length counts most; a common
  // word costs a step; the hint names one next step.
  describe("estimateStrength", () => {
    it("reads sunflower as Too short, 3 more characters", () => {
      expect(estimateStrength("sunflower")).toEqual({
        score: 0,
        level: "too-short",
        hint: { kind: "more", count: 3 },
      });
    });

    it("reads sunflowerfield as Weak, asking for more kinds of character", () => {
      expect(estimateStrength("sunflowerfield")).toEqual({
        score: 1,
        level: "weak",
        hint: { kind: "mix" },
      });
    });

    it("reads Sunflowerfield7 as Fair, 1 more character for Good", () => {
      expect(estimateStrength("Sunflowerfield7")).toEqual({
        score: 2,
        level: "fair",
        hint: { kind: "length", count: 1, next: "good" },
      });
    });

    it("reads Password123! as Fair, avoid common words", () => {
      expect(estimateStrength("Password123!")).toEqual({
        score: 2,
        level: "fair",
        hint: { kind: "avoid-word" },
      });
    });

    it("reads correct horse battery staple as Good, add one of a capital or a number for Strong", () => {
      expect(estimateStrength("correct horse battery staple")).toEqual({
        score: 3,
        level: "good",
        hint: { kind: "add", kinds: ["capital", "number"], count: 1, next: "strong" },
      });
    });

    // Intent (review): with one kind of character, the hint says two more kinds are needed.
    it("reads correcthorsebatterystaple as Good, add two of a capital, a number or a symbol", () => {
      expect(estimateStrength("correcthorsebatterystaple")).toEqual({
        score: 3,
        level: "good",
        hint: { kind: "add", kinds: ["capital", "number", "symbol"], count: 2, next: "strong" },
      });
    });

    it("reads Maple-Orbit-Canyon-Fern-27 as Strong with no hint", () => {
      expect(estimateStrength("Maple-Orbit-Canyon-Fern-27")).toEqual({
        score: 4,
        level: "strong",
        hint: null,
      });
    });

    it("reads an empty value as empty, asking for minLength characters", () => {
      expect(estimateStrength("")).toEqual({
        score: 0,
        level: "empty",
        hint: { kind: "start", minLength: 12 },
      });
    });

    it("costs a step for a run, a repeat and a context word, one level each", () => {
      expect(estimateStrength("Harbor-1234-lake")).toEqual({
        score: 3,
        level: "good",
        hint: { kind: "avoid-run" },
      });
      expect(estimateStrength("Harbor-aaaa-Lake9")).toEqual({
        score: 3,
        level: "good",
        hint: { kind: "avoid-repeat" },
      });
      expect(estimateStrength("Amelie-Harbor-9", { context: ["Amelie"] })).toEqual({
        score: 2,
        level: "fair",
        hint: { kind: "avoid-context" },
      });
      expect(estimateStrength("passwordpassword")).toMatchObject({ score: 1, level: "weak" });
    });

    it("counts characters as code points", () => {
      expect(estimateStrength("🌻🌻🌻🌻🌻🌻🌻🌻🌻🌻🌻")).toMatchObject({
        level: "too-short",
        hint: { kind: "more", count: 1 },
      });
    });
  });

  describe("rules", () => {
    it("lists the four default rules in Merino's words", () => {
      expect(defaultPasswordRules.map((rule) => rule.label)).toEqual([
        "12 characters or more",
        "Upper and lowercase",
        "A number",
        "A symbol",
      ]);
    });

    it("counts a space as a symbol", () => {
      const symbol = defaultPasswordRules.find((rule) => rule.id === "symbol")!;
      expect(symbol.test("two words")).toBe(true);
      expect(symbol.test("twowords")).toBe(false);
    });

    it("takes its own length and labels", () => {
      const rules = createPasswordRules({ minLength: 10, labels: { number: "Een cijfer" } });
      expect(rules.map((rule) => rule.label)).toEqual([
        "10 characters or more",
        "Upper and lowercase",
        "Een cijfer",
        "A symbol",
      ]);
      expect(rules[0]!.test("abcdefghi")).toBe(false);
      expect(rules[0]!.test("abcdefghij")).toBe(true);
    });

    it("ticks each rule as the person types and says met or not met", async () => {
      const { container } = render(<PasswordField label="Password" rules />);
      expect(ruleText(container)).toEqual([
        "12 characters or more, not met",
        "Upper and lowercase, not met",
        "A number, not met",
        "A symbol, not met",
      ]);
      await userEvent.type(input(), "Harbor7");
      expect(ruleText(container)).toEqual([
        "12 characters or more, not met",
        "Upper and lowercase, met",
        "A number, met",
        "A symbol, not met",
      ]);
      await userEvent.type(input(), "-Juniper");
      expect(ruleText(container)).toEqual([
        "12 characters or more, met",
        "Upper and lowercase, met",
        "A number, met",
        "A symbol, met",
      ]);
    });

    it("puts the rule list in the input's description", () => {
      const { container } = render(<PasswordField label="Password" rules />);
      const list = container.querySelector('[data-slot="password-field-rules"]')!;
      expect(input().getAttribute("aria-describedby")?.split(" ")).toContain(list.id);
    });
  });

  describe("field", () => {
    it("works uncontrolled: typing changes the value and reports it", async () => {
      const onValueChange = vi.fn();
      render(<PasswordField label="Password" defaultValue="Ada" onValueChange={onValueChange} />);
      await userEvent.type(input(), "!");
      expect(input().value).toBe("Ada!");
      expect(onValueChange).toHaveBeenLastCalledWith("Ada!");
    });

    it("works controlled: the parent owns the value", async () => {
      function Controlled() {
        const [value, setValue] = useState("");
        return (
          <PasswordField label="Password" value={value} onValueChange={(v) => setValue(v.trim())} />
        );
      }
      render(<Controlled />);
      await userEvent.type(input(), "a b");
      expect(input().value).toBe("ab");
    });

    it("hides the password until the toggle is pressed, then shows it", async () => {
      render(<PasswordField label="Password" defaultValue="Juniper" />);
      const toggle = screen.getByRole("button", { name: "Show password" });
      expect(input().type).toBe("password");
      expect(toggle.getAttribute("aria-pressed")).toBe("false");
      await userEvent.click(toggle);
      expect(input().type).toBe("text");
      expect(toggle.getAttribute("aria-pressed")).toBe("true");
    });

    it("offers Copy only while the password shows and is not empty", async () => {
      render(<PasswordField label="Password" defaultValue="Juniper" />);
      expect(screen.queryByRole("button", { name: "Copy password" })).toBeNull();
      await userEvent.click(screen.getByRole("button", { name: "Show password" }));
      expect(screen.getByRole("button", { name: "Copy password" })).toBeTruthy();
      await userEvent.clear(input());
      expect(screen.queryByRole("button", { name: "Copy password" })).toBeNull();
    });

    // Intent (review): only the meter or Suggest one mark a new password; rules alone do not.
    it("defaults autocomplete to current-password, and new-password with the meter or Suggest one", () => {
      const cases: [Partial<Parameters<typeof PasswordField>[0]>, string][] = [
        [{}, "current-password"],
        [{ rules: true }, "current-password"],
        [{ strength: true }, "new-password"],
        [{ suggest: true }, "new-password"],
      ];
      for (const [props, expected] of cases) {
        const { unmount } = render(<PasswordField label="Password" {...props} />);
        expect(input().getAttribute("autocomplete")).toBe(expected);
        unmount();
      }
    });

    // Intent (review): the hint under a masked field never shows or reads out what it found.
    it("names the pattern to avoid without the characters it found", () => {
      render(<PasswordField label="Password" strength context={["Amelie"]} />);
      const meter = screen.getByRole("meter");
      const cases: [string, string][] = [
        ["Harbor-5678-lake", "Good. Avoid runs like 1234 or abcd"],
        ["Harbor-zzzz-Lake9", "Good. Avoid repeating one character"],
        ["Amelie-Harbor-9", "Fair. Avoid your name or this site's name"],
        ["Qwerty-Harbor-9", "Fair. Avoid common words like password"],
      ];
      for (const [typed, expected] of cases) {
        fireEvent.change(input(), { target: { value: typed } });
        expect(meter.getAttribute("aria-valuetext")).toBe(expected);
        expect(meter.textContent).toContain(expected.split(". ")[1]);
      }
    });

    // Intent (review): a score prop may be costly, so it runs only when something reads it.
    it("does not score when neither the meter nor onStrengthChange reads it", () => {
      const score = vi.fn(() => ({ score: 3 as const, level: "good" as const, hint: null }));
      const { unmount } = render(
        <PasswordField label="Password" rules defaultValue="x" score={score} />,
      );
      expect(score).not.toHaveBeenCalled();
      unmount();
      render(
        <PasswordField
          label="Password"
          defaultValue="x"
          score={score}
          onStrengthChange={() => {}}
        />,
      );
      expect(score).toHaveBeenCalled();
    });

    // Intent (review): each rule is tested once per render, not again for the list.
    it("tests each rule once per render", () => {
      const test = vi.fn(() => true);
      render(<PasswordField label="Password" rules={[{ id: "own", label: "Own", test }]} />);
      expect(test).toHaveBeenCalledTimes(1);
    });

    // Intent (review): the toggle keeps its name and pressed state; a tooltip says Hide when shown.
    it("keeps the toggle's name and shows Show password or Hide password as its tooltip", async () => {
      render(
        <TooltipProvider delay={0}>
          <PasswordField label="Password" defaultValue="Juniper" />
        </TooltipProvider>,
      );
      const toggle = screen.getByRole("button", { name: "Show password" });
      await userEvent.hover(toggle);
      expect((await screen.findByRole("tooltip")).textContent).toBe("Show password");
      await userEvent.click(toggle);
      expect(toggle.getAttribute("aria-label")).toBe("Show password");
      expect(toggle.getAttribute("aria-pressed")).toBe("true");
      // A press closes the tooltip; the next hover names what the next press does.
      await userEvent.unhover(toggle);
      await userEvent.hover(toggle);
      expect((await screen.findByRole("tooltip")).textContent).toBe("Hide password");
      expect(toggle.hasAttribute("aria-describedby")).toBe(false);
    });

    // Intent (review): submitting hides the password, sends it unchanged and drops Copy.
    it("submits the value unchanged and masks it again", async () => {
      let sent: FormDataEntryValue | null = null;
      render(
        <form
          onSubmit={(event) => {
            event.preventDefault();
            sent = new FormData(event.currentTarget).get("password");
          }}
        >
          <PasswordField
            label="Password"
            name="password"
            defaultValue="Maple-Orbit-Canyon-Fern-27"
            defaultRevealed
          />
          <button type="submit">Continue</button>
        </form>,
      );
      expect(input().type).toBe("text");
      expect(screen.getByRole("button", { name: "Copy password" })).toBeTruthy();
      await userEvent.click(screen.getByRole("button", { name: "Continue" }));
      expect(sent).toBe("Maple-Orbit-Canyon-Fern-27");
      expect(input().type).toBe("password");
      expect(screen.queryByRole("button", { name: "Copy password" })).toBeNull();
    });

    // Intent (review): a form reset puts an uncontrolled field back to its default value.
    it("restores defaultValue and clears the status on form reset", () => {
      vi.useFakeTimers();
      const { container } = render(
        <form>
          <PasswordField label="Password" rules defaultValue="Juniper" />
        </form>,
      );
      const status = container.querySelector('[data-slot="password-field-status"]')!;
      fireEvent.change(input(), { target: { value: "Juniper-Harbor-7" } });
      act(() => void vi.advanceTimersByTime(700));
      expect(status.textContent).toBe("4 of 4 rules met.");
      act(() => {
        container.querySelector("form")!.reset();
        vi.advanceTimersByTime(0);
      });
      expect(input().value).toBe("Juniper");
      expect(status.textContent).toBe("");
      expect(ruleText(container)[0]).toBe("12 characters or more, not met");
    });

    // Intent (review): a form that cancels its reset keeps what the person typed.
    it("keeps the typed value when the form cancels its reset", () => {
      vi.useFakeTimers();
      const { container } = render(
        <form onReset={(event) => event.preventDefault()}>
          <PasswordField label="Password" rules defaultValue="Juniper" />
        </form>,
      );
      const status = container.querySelector('[data-slot="password-field-status"]')!;
      fireEvent.change(input(), { target: { value: "Juniper-Harbor-7" } });
      act(() => void vi.advanceTimersByTime(700));
      act(() => {
        container.querySelector("form")!.reset();
        vi.advanceTimersByTime(0);
      });
      expect(input().value).toBe("Juniper-Harbor-7");
      expect(status.textContent).toBe("4 of 4 rules met.");
    });

    // Intent (review): a submit right after a reset in the same turn still leaves the password masked.
    it("stays masked when the form submits right after a reset", () => {
      vi.useFakeTimers();
      const { container } = render(
        <form onSubmit={(event) => event.preventDefault()}>
          <PasswordField label="Password" defaultValue="Juniper" defaultRevealed />
        </form>,
      );
      expect(input().type).toBe("text");
      act(() => {
        const form = container.querySelector("form")!;
        form.reset();
        fireEvent.submit(form);
        vi.advanceTimersByTime(0);
      });
      expect(input().type).toBe("password");
    });

    // Intent (review): a cancelled reset does not stop an accepted one in the same turn from masking.
    it("masks again when one reset is accepted and a second in the same turn is cancelled", () => {
      vi.useFakeTimers();
      let resets = 0;
      const { container } = render(
        <form
          onReset={(event) => {
            resets += 1;
            if (resets === 2) event.preventDefault();
          }}
        >
          <PasswordField label="Password" defaultValue="Juniper" />
        </form>,
      );
      fireEvent.change(input(), { target: { value: "Juniper-Harbor-7" } });
      fireEvent.click(screen.getByRole("button", { name: "Show password" }));
      expect(input().type).toBe("text");
      act(() => {
        const form = container.querySelector("form")!;
        form.reset();
        form.reset();
        vi.advanceTimersByTime(0);
      });
      expect(resets).toBe(2);
      expect(input().value).toBe("Juniper");
      expect(input().type).toBe("password");
    });

    // Intent (review): Copy cannot be used while the field is disabled.
    it("disables Copy with the field", () => {
      render(<PasswordField label="Password" defaultValue="Juniper" defaultRevealed disabled />);
      expect(
        screen.getByRole<HTMLButtonElement>("button", { name: "Copy password" }).disabled,
      ).toBe(true);
    });

    // Intent (error-nudge recipe): the nearest data-motion wins over the system setting.
    it("nudges sideways or stays still by the nearest data-motion setting", () => {
      const animate = vi.fn();
      HTMLElement.prototype.animate = animate;
      // The system asks for reduced motion throughout; only the data-motion switch changes.
      vi.stubGlobal("matchMedia", (media: string) => ({
        matches: media.includes("reduce"),
        addEventListener: () => {},
        removeEventListener: () => {},
      }));
      function Nudged({ motion, error }: { motion?: string; error?: string }) {
        return (
          <div data-motion={motion}>
            <PasswordField label="Password" error={error} />
          </div>
        );
      }
      try {
        const { rerender } = render(<Nudged motion="full" />);
        rerender(<Nudged motion="full" error="Wrong" />);
        expect(animate).toHaveBeenCalledTimes(1);
        expect((animate.mock.lastCall![0] as Keyframe[])[1]).toHaveProperty("transform");
        rerender(<Nudged motion="reduced" />);
        rerender(<Nudged motion="reduced" error="Wrong" />);
        rerender(<Nudged />);
        rerender(<Nudged error="Wrong" />);
        expect(animate).toHaveBeenCalledTimes(1);
      } finally {
        delete (HTMLElement.prototype as Partial<HTMLElement>).animate;
      }
    });

    it("shows the level word and the next step under the meter", async () => {
      const { container } = render(<PasswordField label="Password" strength />);
      await userEvent.type(input(), "sunflower");
      const meter = screen.getByRole("meter", { name: "Password strength" });
      expect(meter.getAttribute("aria-valuetext")).toBe("Too short. 3 more characters");
      expect(meter.getAttribute("aria-valuenow")).toBe("0");
      await userEvent.clear(input());
      await userEvent.type(input(), "Password123!");
      expect(meter.getAttribute("aria-valuetext")).toBe("Fair. Avoid common words like password");
      expect(meter.getAttribute("aria-valuenow")).toBe("2");
      const filled = container.querySelectorAll(
        '[data-slot="password-field-segment"][data-state="on"]',
      );
      expect(filled).toHaveLength(2);
    });

    it("reports the level and rules met so a form can gate Save", async () => {
      const onStrengthChange = vi.fn();
      render(<PasswordField label="Password" rules strength onStrengthChange={onStrengthChange} />);
      expect(onStrengthChange).toHaveBeenLastCalledWith({ level: 0, word: "", met: 0, total: 4 });
      await userEvent.type(input(), "Maple-Orbit-Canyon-Fern-27");
      expect(onStrengthChange).toHaveBeenLastCalledWith({
        level: 4,
        word: "Strong",
        met: 4,
        total: 4,
      });
    });

    it("takes another checker through score", async () => {
      render(
        <PasswordField
          label="Password"
          strength
          score={() => ({ score: 3, level: "good", hint: null })}
        />,
      );
      await userEvent.type(input(), "z");
      expect(screen.getByRole("meter").getAttribute("aria-valuetext")).toBe("Good");
    });

    it("says the level and rules met 700 ms after typing stops, not on each key", () => {
      vi.useFakeTimers();
      const { container } = render(<PasswordField label="Password" rules strength />);
      const status = container.querySelector('[data-slot="password-field-status"]')!;
      for (const typed of ["S", "Sunflower", "Sunflowerfield7"]) {
        fireEvent.change(input(), { target: { value: typed } });
        act(() => void vi.advanceTimersByTime(400));
        expect(status.textContent).toBe("");
      }
      act(() => void vi.advanceTimersByTime(299));
      expect(status.textContent).toBe("");
      act(() => void vi.advanceTimersByTime(1));
      expect(status.textContent).toBe("Fair. 3 of 4 rules met.");
    });

    it("takes its words from messages", () => {
      render(
        <PasswordField label="Password" defaultValue="x" messages={{ show: "Wachtwoord tonen" }} />,
      );
      expect(screen.getByRole("button", { name: "Wachtwoord tonen" })).toBeTruthy();
    });

    // Hebrew is written as escapes, so an editor cannot turn the lines round. Both open with a Latin word,
    // so their first letter says nothing about their direction.
    it("leaves a Hebrew rule and hint to the page's direction", () => {
      const rule = "ASCII \u05d1\u05dc\u05d1\u05d3";
      const hint = "Merino \u05de\u05d1\u05e7\u05e9 \u05e2\u05d5\u05d3.";
      render(
        <PasswordField
          label="Password"
          defaultValue="ab"
          strength
          rules={[{ id: "ascii", label: rule, test: () => false }]}
          messages={{ hint: () => hint }}
        />,
      );
      for (const line of [rule, hint])
        expect(screen.getByText(line).closest("[dir], bdi")).toBeNull();
    });
  });

  describe("Suggest one", () => {
    it("fills four words and a number, shows it, says so and keeps focus on the button", async () => {
      const onValueChange = vi.fn();
      const { container } = render(
        <PasswordField label="Password" suggest strength onValueChange={onValueChange} />,
      );
      const button = screen.getByRole("button", { name: "Suggest one" });
      await userEvent.click(button);
      expect(input().value).toMatch(/^([A-Z][a-z]+-){4}[1-9]\d$/);
      expect(onValueChange).toHaveBeenLastCalledWith(input().value);
      expect(input().type).toBe("text");
      expect(document.activeElement).toBe(button);
      expect(container.querySelector('[data-slot="password-field-status"]')?.textContent).toBe(
        "Suggested password filled in and shown",
      );
      expect(screen.getByRole("meter").getAttribute("aria-valuetext")).toBe("Strong");
    });

    // Intent (review): a controlled parent may refuse the suggestion; nothing then shows or is said.
    it("reveals and announces only a suggestion the parent accepted", async () => {
      function Refusing() {
        const [value, setValue] = useState("Juniper");
        return (
          <PasswordField
            label="Password"
            suggest={() => "Kite-Harbor-Ember-Fig-41"}
            value={value}
            onValueChange={(next) => {
              if (next !== "Kite-Harbor-Ember-Fig-41") setValue(next);
            }}
          />
        );
      }
      const { container } = render(<Refusing />);
      await userEvent.click(screen.getByRole("button", { name: "Suggest one" }));
      expect(input().value).toBe("Juniper");
      expect(input().type).toBe("password");
      expect(container.querySelector('[data-slot="password-field-status"]')?.textContent).toBe("");
    });

    // Intent (review): a parent that accepts the suggestion later still gets it shown and announced.
    it("reveals and announces a suggestion the parent accepts later", async () => {
      function Later() {
        const [value, setValue] = useState("Juniper");
        const offered = useRef("");
        return (
          <>
            <PasswordField
              label="Password"
              suggest={() => "Kite-Harbor-Ember-Fig-41"}
              value={value}
              onValueChange={(next) => {
                offered.current = next;
              }}
            />
            <button type="button" onClick={() => setValue(offered.current)}>
              Accept
            </button>
          </>
        );
      }
      const { container } = render(<Later />);
      const status = () =>
        container.querySelector('[data-slot="password-field-status"]')?.textContent;
      await userEvent.click(screen.getByRole("button", { name: "Suggest one" }));
      expect(input().type).toBe("password");
      expect(status()).toBe("");
      await userEvent.click(screen.getByRole("button", { name: "Accept" }));
      expect(input().value).toBe("Kite-Harbor-Ember-Fig-41");
      expect(input().type).toBe("text");
      expect(status()).toBe("Suggested password filled in and shown");
    });

    it("announces nothing when the parent keeps the password hidden", async () => {
      function Hidden() {
        const [value, setValue] = useState("");
        return (
          <PasswordField
            label="Password"
            suggest
            value={value}
            onValueChange={setValue}
            revealed={false}
          />
        );
      }
      const { container } = render(<Hidden />);
      await userEvent.click(screen.getByRole("button", { name: "Suggest one" }));
      expect(input().value).toMatch(/^([A-Z][a-z]+-){4}[1-9]\d$/);
      expect(input().type).toBe("password");
      expect(container.querySelector('[data-slot="password-field-status"]')?.textContent).toBe("");
    });

    it("reveals and announces a suggestion a controlled parent accepted", async () => {
      function Accepting() {
        const [value, setValue] = useState("");
        const [revealed, setRevealed] = useState(false);
        return (
          <PasswordField
            label="Password"
            suggest
            value={value}
            onValueChange={setValue}
            revealed={revealed}
            onRevealedChange={setRevealed}
          />
        );
      }
      const { container } = render(<Accepting />);
      await userEvent.click(screen.getByRole("button", { name: "Suggest one" }));
      expect(input().type).toBe("text");
      expect(container.querySelector('[data-slot="password-field-status"]')?.textContent).toBe(
        "Suggested password filled in and shown",
      );
    });

    // Intent (review): Suggest one honours readOnly and never cuts a password to fit maxLength.
    it("is unavailable when read-only and only fills a suggestion that fits maxLength", async () => {
      const { unmount } = render(<PasswordField label="Password" suggest readOnly />);
      expect(screen.getByRole<HTMLButtonElement>("button", { name: "Suggest one" }).disabled).toBe(
        true,
      );
      unmount();
      const drawn = ["Kite-Harbor-Ember-Fig-41", "Kite-Fig-41"];
      const { unmount: unmountShort } = render(
        <PasswordField label="Password" suggest={() => drawn.shift()!} maxLength={12} />,
      );
      await userEvent.click(screen.getByRole("button", { name: "Suggest one" }));
      expect(input().value).toBe("Kite-Fig-41");
      unmountShort();
      render(
        <PasswordField
          label="Password"
          suggest={() => "Kite-Harbor-Ember-Fig-41"}
          maxLength={12}
        />,
      );
      await userEvent.click(screen.getByRole("button", { name: "Suggest one" }));
      expect(input().value).toBe("");
    });

    // Intent (review): when nothing fits, the field says so and keeps its value.
    it("says no suggestion fits and keeps the value when none fits maxLength", async () => {
      const { container } = render(
        <PasswordField
          label="Password"
          suggest={() => "Kite-Harbor-Ember-Fig-41"}
          maxLength={12}
          defaultValue="Juniper"
          defaultRevealed={false}
        />,
      );
      await userEvent.click(screen.getByRole("button", { name: "Suggest one" }));
      expect(input().value).toBe("Juniper");
      expect(input().type).toBe("password");
      expect(container.querySelector('[data-slot="password-field-status"]')?.textContent).toBe(
        "No suggestion fits this field's length limit",
      );
    });

    // Intent (review): after a shown suggestion, an attempt that cannot fit says so and changes nothing else.
    it("says no suggestion fits after an earlier one was shown, keeping it as typed", async () => {
      let next = "Kite-Harbor-Ember-Fig-41";
      const { container } = render(
        <PasswordField label="Password" suggest={() => next} maxLength={24} />,
      );
      const status = container.querySelector('[data-slot="password-field-status"]')!;
      await userEvent.click(screen.getByRole("button", { name: "Suggest one" }));
      expect(status.textContent).toBe("Suggested password filled in and shown");
      next = "Maple-Orbit-Canyon-Fern-27";
      await userEvent.click(screen.getByRole("button", { name: "Suggest one" }));
      expect(input().value).toBe("Kite-Harbor-Ember-Fig-41");
      expect(input().type).toBe("text");
      expect(status.textContent).toBe("No suggestion fits this field's length limit");
    });

    it("takes its own generator", async () => {
      render(<PasswordField label="Password" suggest={() => "Kite-Harbor-Ember-Fig-41"} />);
      await userEvent.click(screen.getByRole("button", { name: "Suggest one" }));
      expect(input().value).toBe("Kite-Harbor-Ember-Fig-41");
    });

    it("draws from crypto.getRandomValues, never Math.random", () => {
      const secure = vi.spyOn(crypto, "getRandomValues");
      const weak = vi.spyOn(Math, "random");
      generatePassword();
      generatePassword({ style: "random" });
      expect(secure).toHaveBeenCalled();
      expect(weak).not.toHaveBeenCalled();
    });

    it("builds words from four different list words and a number from 10 to 99", () => {
      const fixed = [5, 5, 900, 17, 1023, 88];
      let call = 0;
      vi.spyOn(crypto, "getRandomValues").mockImplementation(
        <T extends ArrayBufferView>(array: T): T => {
          (array as unknown as Uint32Array)[0] = fixed[call++]!;
          return array;
        },
      );
      // The repeated 5 is drawn again, so the words are list entries 5, 900, 17 and 1023, then 10 + 88.
      const word = (index: number) =>
        passwordWords[index]![0]!.toUpperCase() + passwordWords[index]!.slice(1);
      expect(generatePassword()).toBe(`${word(5)}-${word(900)}-${word(17)}-${word(1023)}-98`);
    });

    it("keeps a list of 1,024 different words", () => {
      expect(passwordWords).toHaveLength(1024);
      expect(new Set(passwordWords).size).toBe(1024);
    });

    it("builds random passwords as four groups of four without look-alikes", () => {
      for (let i = 0; i < 50; i++) {
        const value = generatePassword({ style: "random" });
        expect(value).toMatch(/^[A-HJ-NP-Za-km-np-z2-9]{4}(-[A-HJ-NP-Za-km-np-z2-9]{4}){3}$/);
        expect(value).toMatch(/[A-Z]/);
        expect(value).toMatch(/[a-z]/);
        expect(value).toMatch(/\d/);
      }
    });

    it("always suggests a Strong password in the words form", () => {
      for (let i = 0; i < 200; i++) {
        expect(estimateStrength(generatePassword()).level).toBe("strong");
      }
    });
  });

  it("shows both buttons' tooltips inside the container, within its theme", async () => {
    renderInDark((container) => (
      <PasswordField label="Password" suggest={() => "maple-orbit-27"} container={container} />
    ));
    await userEvent.hover(screen.getByRole("button", { name: "Show password" }));
    expect(themeOf(await screen.findByRole("tooltip"))).toBe("dark");
    await userEvent.unhover(screen.getByRole("button", { name: "Show password" }));
    await waitFor(() => expect(screen.queryByRole("tooltip")).toBeNull());
    await userEvent.click(screen.getByRole("button", { name: "Suggest one" }));
    await userEvent.hover(screen.getByRole("button", { name: "Copy password" }));
    expect(themeOf(await screen.findByRole("tooltip"))).toBe("dark");
  });
});

describe("keyboard", () => {
  it("walks Suggest one, the input, Copy and the toggle in order, and skips a disabled field", async () => {
    render(
      <>
        <PasswordField label="Password" suggest defaultValue="Juniper" defaultRevealed />
        <PasswordField label="Old password" disabled />
      </>,
    );
    await userEvent.tab();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Suggest one" }));
    await userEvent.tab();
    expect(input()).toBe(document.activeElement);
    await userEvent.tab();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Copy password" }));
    await userEvent.tab();
    const toggle = screen.getAllByRole("button", { name: "Show password" })[0]!;
    expect(document.activeElement).toBe(toggle);
    await userEvent.keyboard("{Enter}");
    expect(input().type).toBe("password");
    await userEvent.tab();
    expect(document.body.contains(document.activeElement)).toBe(true);
    expect(document.activeElement?.closest('[data-slot="password-field"]')).toBeNull();
  });

  it("moves focus to the input when its label is activated", async () => {
    render(<PasswordField label="Password" />);
    await userEvent.click(screen.getByText("Password"));
    expect(input()).toBe(document.activeElement);
  });
});

describe("axe", () => {
  it("has no violations with rules, meter, suggest, shown, invalid and disabled", async () => {
    const { container } = render(
      <div>
        <PasswordField
          label="New password"
          rules
          strength
          suggest
          defaultValue="Sunflowerfield7"
          defaultRevealed
        />
        <PasswordField label="Password" error="That password does not match this account." />
        <PasswordField label="Old password" disabled description="Only the owner can change it." />
      </div>,
    );
    expect(await axeViolations(container)).toEqual([]);
  });

  it("flags an unlabelled password input, proving the check can fail", async () => {
    const { container } = render(<input type="password" />);
    expect((await axeViolations(container)).join()).toContain("label");
  });
});
