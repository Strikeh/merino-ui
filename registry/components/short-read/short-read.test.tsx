import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { axeViolations, describeContract } from "../../contract/harness";
import { Read, ShortRead, type ShortReadValue } from "./short-read";
import { countWords, speedFor, stepFor } from "./short-read-model";

afterEach(() => {
  window.location.hash = "";
});

describeContract({
  slot: "short-read",
  composable: false,
  render: (props) => (
    <ShortRead {...props}>
      <p data-read="1">Frost is due on Thursday night.</p>
    </ShortRead>
  ),
});

/*
 * At 60 words a minute a word takes a second, so each part's time is its word count, written after it.
 * The picture takes 10 seconds and its caption 3: 58 seconds in all.
 */
function Garden({ frost = "Frost is due on Thursday night." }: { frost?: string }) {
  return (
    <>
      <h3>Cold nights</h3>
      <p>
        <Read level={1}>{frost}</Read> {/* 6 */}
        <Read level={2} id="cover">
          Cover the young plants before dusk.
        </Read>{" "}
        {/* 6 */}
        <Read level={3}>A single sheet of newspaper also helps.</Read> {/* 7 */}
      </p>
      <h3>Water</h3>
      <p>
        <Read level={1}>Water in the morning.</Read> {/* 4 */}
        <Read level={2}>Less of it is lost to the sun.</Read> {/* 8 */}
      </p>
      <ul>
        <li data-read="2" id="barrel">
          Empty the rain barrel before it freezes.
        </li>
        <li>The shed key hangs behind the door.</li>
      </ul>
      <figure data-read="3">
        <img id="beds" src="/beds.jpg" alt="Raised beds under fleece" />
        <figcaption>The back beds.</figcaption>
      </figure>
    </>
  );
}

const [FROST, COVER, SHEET, MORNING, SUN, BARREL, SHED, BEDS] = [
  "Frost is due",
  "Cover the young",
  "A single sheet",
  "Water in the morning",
  "Less of it",
  "Empty the rain",
  "The shed key",
  "The back beds",
];

/** The first words of every part on screen, in the order of the page. */
function showing(container: HTMLElement): string[] {
  const text = container.querySelector('[data-slot="short-read-text"]')!;
  return [...text.querySelectorAll("p > span, li, figure")]
    .filter((part) => !part.closest("[data-short-read-off]"))
    .map((part) => part.textContent.trim())
    .map((words) =>
      [FROST, COVER, SHEET, MORNING, SUN, BARREL, SHED, BEDS].find((start) =>
        words.startsWith(start),
      )!,
    );
}

const short = (props: Partial<Parameters<typeof ShortRead>[0]> = {}) => (
  <ShortRead wordsPerMinute={60} {...props}>
    <Garden />
  </ShortRead>
);

const slider = () => screen.getByRole("slider", { name: "The time you have" });
const time = (container: HTMLElement) =>
  container.querySelector('[data-slot="short-read-time"]')!.textContent;
const end = (container: HTMLElement) =>
  container.querySelector('[data-slot="short-read-end"] > span')!.textContent;

async function press(key: string): Promise<void> {
  act(() => slider().focus());
  await userEvent.setup().keyboard(key);
}

describe("interaction", () => {
  it("adds to what the step before showed, one step at a time", async () => {
    const { container } = render(short());
    await press("{Home}");
    const steps = [showing(container)];
    for (let i = 0; i < 6; i += 1) {
      await press("{ArrowRight}");
      steps.push(showing(container));
    }
    expect(steps).toEqual([
      [FROST, MORNING],
      [FROST, COVER, MORNING],
      [FROST, COVER, MORNING, SUN],
      [FROST, COVER, MORNING, SUN, BARREL],
      [FROST, COVER, SHEET, MORNING, SUN, BARREL],
      [FROST, COVER, SHEET, MORNING, SUN, BARREL, BEDS],
      [FROST, COVER, SHEET, MORNING, SUN, BARREL, SHED, BEDS],
    ]);
  });

  it("shows the 1s alone at the lowest time, and says the time and what is left out", async () => {
    const { container } = render(short());
    await press("{Home}");
    expect(showing(container)).toEqual([FROST, MORNING]);
    expect(time(container)).toBe("10 sec");
    expect(slider().getAttribute("aria-valuetext")).toBe("10 seconds, 2 of 8 parts");
    expect(end(container)).toBe(
      "Left out: 3 sentences, 2 list items, and 1 picture, about 50 seconds more.",
    );
  });

  it("shows the whole text at first and says so", () => {
    const { container } = render(short());
    expect(showing(container)).toHaveLength(8);
    expect(end(container)).toBe("This is the whole text.");
    expect(time(container)).toBe("1 min");
    expect(container.querySelector('[data-slot="short-read-gap"]')).toBeNull();
  });

  it("switches between just the point and everything with its buttons", async () => {
    const seen = vi.fn();
    const { container } = render(short({ onValueChange: seen }));
    await userEvent.click(screen.getAllByRole("button", { name: "Just the point" })[0]!);
    expect(showing(container)).toEqual([FROST, MORNING]);
    await userEvent.click(screen.getAllByRole("button", { name: "Read it all" })[1]!);
    expect(showing(container)).toHaveLength(8);
    expect(seen.mock.calls).toEqual([[10], ["all"]]);
  });

  it("follows the controlled value until the parent changes it", async () => {
    const seen = vi.fn();
    const { container } = render(short({ value: 25, onValueChange: seen }));
    await press("{ArrowRight}");
    expect(seen).toHaveBeenCalledWith(35);
    expect(showing(container)).toEqual([FROST, COVER, MORNING, SUN]);
  });

  it("works controlled with state, taking the last stop within the time", () => {
    function Controlled() {
      const [value, setValue] = useState<ShortReadValue>(30);
      return (
        <>
          <button onClick={() => setValue(41)}>More</button>
          {short({ value })}
        </>
      );
    }
    const { container } = render(<Controlled />);
    // 30 seconds has no stop of its own: the stop at 25 adds nothing before 35.
    expect(time(container)).toBe("25 sec");
    fireEvent.click(screen.getByText("More"));
    expect(time(container)).toBe("40 sec");
    expect(showing(container)).toContain(SHEET);
  });

  it("puts one mark per run of left-out parts, which opens them and takes the focus there", async () => {
    const { container } = render(short({ defaultValue: 10 }));
    const marks = screen.getAllByRole("button", { name: /left out here/ });
    expect(marks.map((mark) => mark.getAttribute("aria-label"))).toEqual([
      "Show 2 parts left out here",
      "Show 4 parts left out here",
    ]);
    await userEvent.click(marks[0]!);
    expect(showing(container)).toEqual([FROST, COVER, SHEET, MORNING]);
    expect(document.activeElement?.textContent).toBe("Cover the young plants before dusk.");
    expect(screen.getAllByRole("button", { name: /left out here/ })).toHaveLength(1);
  });

  it("closes what was opened when the time changes", async () => {
    const { container } = render(short({ defaultValue: 10 }));
    await userEvent.click(screen.getByRole("button", { name: "Show 2 parts left out here" }));
    await press("{ArrowRight}");
    expect(showing(container)).toEqual([FROST, COVER, MORNING]);
  });

  it.each([
    ["sentence", "cover", COVER],
    ["list item", "barrel", BARREL],
    ["picture", "beds", BEDS],
  ])("opens a left-out %s that a link points at", async (_, id, part) => {
    const { container } = render(
      <>
        <a href={`#${id}`}>Jump there</a>
        {short({ defaultValue: 10 })}
      </>,
    );
    expect(showing(container)).not.toContain(part);
    await userEvent.click(screen.getByText("Jump there"));
    expect(showing(container)).toEqual(
      [FROST, COVER, MORNING, BARREL, BEDS].filter(
        (start) => start === FROST || start === MORNING || start === part,
      ),
    );
  });

  it("opens the part the address already points at", () => {
    window.location.hash = "#barrel";
    Element.prototype.scrollIntoView = vi.fn();
    const { container } = render(short({ defaultValue: 10 }));
    expect(showing(container)).toEqual([FROST, MORNING, BARREL]);
  });

  it("takes a changed text while parts are left out", async () => {
    const view = (frost: string, extra: boolean) => (
      <ShortRead wordsPerMinute={60} defaultValue={10}>
        <Garden frost={frost} />
        {extra ? <p data-read="1">Close the greenhouse.</p> : null}
      </ShortRead>
    );
    const { container, rerender } = render(view("Frost is due on Thursday night.", false));
    rerender(view("Frost is due on Friday.", true));
    await waitFor(() =>
      expect(screen.getByRole("slider").getAttribute("aria-valuetext")).toBe(
        // The new 1s take 12 seconds, so the lowest time is now 15.
        "15 seconds, 3 of 9 parts",
      ),
    );
    expect(screen.getByText("Frost is due on Friday.").closest("[hidden]")).toBeNull();
    expect(screen.getByText("Close the greenhouse.").closest("[hidden]")).toBeNull();
    expect(showing(container)).not.toContain(COVER);
  });

  it("greys a heading whose section shows nothing and marks it there", () => {
    render(
      <ShortRead wordsPerMinute={60} defaultValue={5}>
        <p data-read="1">Frost is due on Thursday night.</p>
        <h3>Seeds</h3>
        <p data-read="3">Order next year&apos;s seeds while the list is complete.</p>
      </ShortRead>,
    );
    const heading = screen.getByRole("heading", { name: /Seeds/ });
    expect(heading.hasAttribute("data-short-read-away")).toBe(true);
    expect(heading.querySelector('[data-slot="short-read-gap"]')).not.toBeNull();
  });

  it("counts code twice and a given time as it is", async () => {
    const { container } = render(
      <ShortRead wordsPerMinute={60}>
        <p data-read="1">Run this first.</p>
        <pre data-read="2">
          <code>pnpm install --frozen-lockfile now</code>
        </pre>
        <p data-read="3" data-read-seconds="40">
          Study the diagram.
        </p>
      </ShortRead>,
    );
    await press("{Home}");
    // 4 words of code take 8 seconds, and the diagram its 40: 48, told in steps of 5.
    expect(end(container)).toBe(
      "Left out: 1 paragraph and 1 piece of code, about 50 seconds more.",
    );
  });

  it("warns about loose text beside marked sentences and about a text without a 1", () => {
    const warned = vi.spyOn(console, "warn").mockImplementation(() => {});
    render(
      <ShortRead>
        <p>
          <span data-read="2">Water in the morning.</span> Loose words here.
        </p>
      </ShortRead>,
    );
    expect(warned.mock.calls.map(([message]) => String(message))).toEqual([
      'ShortRead: "Loose words here." is outside every part, so it always shows.',
      'ShortRead: mark what must always show with data-read="1".',
    ]);
    warned.mockRestore();
  });

  it("gives the text back whole for printing and shortens it again after", () => {
    const { container } = render(short({ defaultValue: 10 }));
    act(() => void window.dispatchEvent(new Event("beforeprint")));
    expect(showing(container)).toHaveLength(8);
    expect(container.querySelector('[data-slot="short-read-gap"]')).toBeNull();
    act(() => void window.dispatchEvent(new Event("afterprint")));
    expect(showing(container)).toEqual([FROST, MORNING]);
  });

  it("sends the whole text from the server", () => {
    const sent = renderToString(short({ defaultValue: 10 }));
    expect(sent).toContain("The shed key hangs behind the door.");
    const served = new DOMParser().parseFromString(sent, "text/html");
    expect(served.querySelectorAll("[hidden]")).toHaveLength(0);
  });

  it("speaks the caller's words", async () => {
    render(
      short({
        locale: "nl",
        labels: {
          slider: "Je leestijd",
          point: "Alleen de kern",
          show: (count) => `Toon ${count} delen`,
          value: (value, shown, total) => `${value}, ${shown} van ${total}`,
        },
      }),
    );
    await userEvent.click(screen.getAllByRole("button", { name: "Alleen de kern" })[0]!);
    expect(screen.getByRole("slider", { name: "Je leestijd" }).getAttribute("aria-valuetext")).toBe(
      "10 seconden, 2 van 8",
    );
    expect(screen.getByRole("button", { name: "Toon 2 delen" })).toBeTruthy();
  });
});

describe("keyboard", () => {
  it("takes Home to the 1s and End to everything", async () => {
    const { container } = render(short());
    await press("{Home}");
    expect(showing(container)).toEqual([FROST, MORNING]);
    await press("{End}");
    expect(showing(container)).toHaveLength(8);
  });

  it("opens a mark with Enter", async () => {
    const { container } = render(short({ defaultValue: 10 }));
    act(() => screen.getByRole("button", { name: "Show 4 parts left out here" }).focus());
    await userEvent.keyboard("{Enter}");
    expect(showing(container)).toEqual([FROST, MORNING, SUN, BARREL, SHED, BEDS]);
    expect(document.activeElement?.textContent).toBe("Less of it is lost to the sun.");
  });
});

describe("text", () => {
  it("reads at the speed of the language, or 230 words a minute where it has none", () => {
    expect([speedFor("en-GB"), speedFor("ar"), speedFor("nl-BE"), speedFor("pl")]).toEqual([
      236, 181, 228, 230,
    ]);
  });

  it("steps by 5, 15, 30 and then 60 seconds as the text gets longer", () => {
    expect([120, 121, 300, 301, 900, 901].map(stepFor)).toEqual([5, 15, 15, 30, 30, 60]);
  });

  it("counts the words of a language written without spaces", () => {
    // Four words: I, like, reading, books.
    expect(countWords("我喜欢读书。", "zh")).toBeGreaterThan(1);
    expect(countWords("Frost is due - on Thursday.", "en")).toBe(5);
  });
});

describe("axe", () => {
  it("finds nothing in the whole text", async () => {
    const { container } = render(short());
    expect(await axeViolations(container)).toEqual([]);
  });

  it("finds nothing with parts left out and one opened", async () => {
    const { container } = render(short({ defaultValue: 10 }));
    expect(await axeViolations(container)).toEqual([]);
    await userEvent.click(screen.getByRole("button", { name: "Show 2 parts left out here" }));
    expect(await axeViolations(container)).toEqual([]);
  });

  it("can fail: a mark without a name is reported", async () => {
    const { container } = render(short({ defaultValue: 10 }));
    container.querySelector('[data-slot="short-read-gap"]')!.removeAttribute("aria-label");
    const reported = await axeViolations(container);
    expect(reported.map((violation) => violation.split(":")[0])).toEqual(["button-name"]);
  });
});
