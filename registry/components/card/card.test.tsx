import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { axeViolations, describeContract } from "../../contract/harness";
import {
  Card,
  CardContent,
  CardDescription,
  CardFacts,
  CardFooter,
  CardHeader,
  CardLink,
  CardMedia,
  CardOverlay,
  CardProgress,
  CardTitle,
} from "./card";

describeContract({
  slot: "card",
  render: (props) => (
    <Card {...props}>
      <CardTitle>Plan</CardTitle>
    </Card>
  ),
});

describe("interaction", () => {
  it("has outline, medium padding and no interactive states by default", () => {
    render(<Card>Body</Card>);
    const card = screen.getByText("Body");
    expect(card.tagName).toBe("DIV");
    expect(card.dataset["variant"]).toBe("outline");
    expect(card.dataset["padding"]).toBe("md");
    expect(card.dataset["interactive"]).toBe("false");
    expect(card.className).not.toContain("cursor-pointer");
  });

  it("reflects the chosen variant and padding as hooks and applies the padding scale", () => {
    render(
      <Card variant="raised" padding="lg">
        Body
      </Card>,
    );
    const card = screen.getByText("Body");
    expect(card.dataset["variant"]).toBe("raised");
    expect(card.className).toContain("[--merino-card-p:calc(var(--merino-card-pad)*1.5)]");
  });

  it("drops all padding for padding none, so media can fill the card", () => {
    render(<Card padding="none">Body</Card>);
    expect(screen.getByText("Body").className).toContain("[--merino-card-p:0px]");
  });

  it("adds hover and press states when interactive", () => {
    render(<Card interactive>Body</Card>);
    const card = screen.getByText("Body");
    expect(card.dataset["interactive"]).toBe("true");
    expect(card.className).toContain("cursor-pointer");
  });

  it("renders the title at the chosen heading level, h3 by default", () => {
    render(
      <>
        <CardTitle>Default</CardTitle>
        <CardTitle as="h2">Section</CardTitle>
      </>,
    );
    expect(screen.getByRole("heading", { name: "Default" }).tagName).toBe("H3");
    expect(screen.getByRole("heading", { name: "Section" }).tagName).toBe("H2");
  });

  it("gives every part its slot hook", () => {
    const { container } = render(
      <Card>
        <CardHeader>
          <CardTitle>T</CardTitle>
          <CardDescription>D</CardDescription>
        </CardHeader>
        <CardMedia />
        <CardContent>C</CardContent>
        <CardFooter>F</CardFooter>
      </Card>,
    );
    const slots = [...container.querySelectorAll("[data-slot]")].map((el) =>
      el.getAttribute("data-slot"),
    );
    expect(slots).toEqual([
      "card",
      "card-header",
      "card-title",
      "card-description",
      "card-media",
      "card-content",
      "card-footer",
    ]);
  });
});

// Intent: the approved plan for photo cards. Facts are a description list, progress is spoken as a
// text, and a card with a CardLink is one link plus its own buttons.
describe("photo parts", () => {
  it("lists each fact's label before its value for a screen reader", () => {
    render(
      <CardFacts
        items={[
          { label: "Horses", value: "12" },
          { label: "Weather", value: "Dry" },
        ]}
      />,
    );
    expect(screen.getAllByRole("term").map((term) => term.textContent)).toEqual([
      "Horses",
      "Weather",
    ]);
    expect(screen.getAllByRole("definition").map((value) => value.textContent)).toEqual([
      "12",
      "Dry",
    ]);
    expect(screen.getByText("Horses").nextElementSibling?.textContent).toBe("12");
  });

  const parts = (container: HTMLElement) => [
    container.querySelectorAll('[data-part="done"]').length,
    container.querySelectorAll('[data-part="open"]').length,
  ];

  // Intent: the plan for this piece, progress as a full line for what is done and dots for what is open.
  it.each([
    { value: 6, max: 9, label: "6 of 9 parts read", spoken: "6 of 9 parts read", drawn: [6, 3] },
    { value: 12, max: 9, label: undefined, spoken: "9 of 9", drawn: [9, 0] },
    { value: -1, max: 9, label: undefined, spoken: "0 of 9", drawn: [0, 9] },
    { value: 100, max: 200, label: undefined, spoken: "100 of 200", drawn: [10, 10] },
  ])("draws $value of $max and says $spoken", ({ value, max, label, spoken, drawn }) => {
    const { container } = render(<CardProgress value={value} max={max} label={label} />);
    expect(screen.getByRole("img", { name: spoken })).toBeTruthy();
    expect(parts(container)).toEqual(drawn);
  });

  it("keeps a CardLink and the button beside it as two controls, each with its own press", async () => {
    let booked = 0;
    render(
      <Card>
        <CardTitle>
          <CardLink href="#cottage">Gate cottage</CardLink>
        </CardTitle>
        <button type="button" onClick={() => (booked += 1)}>
          Book
        </button>
      </Card>,
    );
    window.location.hash = "";
    await userEvent.click(screen.getByRole("button", { name: "Book" }));
    expect([booked, window.location.hash]).toEqual([1, ""]);
    await userEvent.click(screen.getByRole("link", { name: "Gate cottage" }));
    expect([booked, window.location.hash]).toEqual([1, "#cottage"]);
  });

  it("has no axe violations with words on a photo, facts, progress and a link", async () => {
    render(
      <Card layout="side">
        <CardMedia ratio={1}>
          <img src="/pasture.webp" alt="Green hills" />
          <CardOverlay>
            <CardTitle>
              <CardLink href="#pasture">North pasture</CardLink>
            </CardTitle>
          </CardOverlay>
        </CardMedia>
        <CardFacts items={[{ label: "Horses", value: "12" }]} />
        <CardProgress value={1} max={3} />
      </Card>,
    );
    expect(await axeViolations(document.body)).toEqual([]);
  });
});

describe("keyboard", () => {
  it("is not a tab stop as a plain card", async () => {
    render(<Card>Body</Card>);
    await userEvent.tab();
    expect(document.body).toBe(document.activeElement);
  });

  it("is a tab stop and activates by Enter when rendered as a link", async () => {
    render(
      <Card interactive render={<a href="#next" />}>
        Open release notes
      </Card>,
    );
    await userEvent.tab();
    const link = screen.getByRole("link", { name: "Open release notes" });
    expect(document.activeElement).toBe(link);
    await userEvent.keyboard("{Enter}");
    expect(window.location.hash).toBe("#next");
  });
});

describe("axe", () => {
  it("has no violations with every part, as a link card", async () => {
    render(
      <Card interactive render={<a href="#next" />}>
        <CardHeader>
          <CardTitle>Release notes</CardTitle>
          <CardDescription>What changed.</CardDescription>
        </CardHeader>
        <CardContent>Body</CardContent>
        <CardFooter>Footer</CardFooter>
      </Card>,
    );
    expect(await axeViolations(document.body)).toEqual([]);
  });

  it("flags a link card with no text, proving the check can fail", async () => {
    render(<Card render={<a href="#next" />} />);
    expect((await axeViolations(document.body)).join()).toContain("link-name");
  });
});
