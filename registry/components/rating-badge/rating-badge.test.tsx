import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { axeViolations, describeContract } from "../../contract/harness";
import { RatingBadge } from "./rating-badge";

// Intent: the user's ask for an award badge with laurel branches, stars, a title and a review count,
// whose stars and laurels can each take a colour, and which can go without laurels.

describeContract({
  slot: "rating-badge",
  render: (props) => (
    <RatingBadge title="Best design tool" description="2,000+ reviews" {...props} />
  ),
});

const laurelsOf = (container: HTMLElement) => [
  ...container.querySelectorAll<SVGElement>('[data-slot="rating-badge-laurel"]'),
];

describe("interaction", () => {
  it("shows five full stars, the title and the review count, in that order", () => {
    const { container } = render(
      <RatingBadge title="Best design tool" description="2,000+ reviews" />,
    );
    const stars = screen.getByRole("img", { name: "Rated 5 out of 5" });
    const title = screen.getByText("Best design tool");
    const count = screen.getByText("2,000+ reviews");
    const after = Node.DOCUMENT_POSITION_FOLLOWING;
    expect(stars.compareDocumentPosition(title) & after).toBe(after);
    expect(title.compareDocumentPosition(count) & after).toBe(after);
    expect(container.textContent).toBe("Best design tool2,000+ reviews");
  });

  it("draws a branch on either side, hidden from assistive technology", () => {
    const { container } = render(<RatingBadge title="Best design tool" />);
    expect(
      laurelsOf(container).map((laurel) => [
        laurel.dataset["side"],
        laurel.getAttribute("aria-hidden"),
      ]),
    ).toEqual([
      ["left", "true"],
      ["right", "true"],
    ]);
  });

  it("goes without laurels when asked, keeping its stars", () => {
    const { container } = render(<RatingBadge title="Best design tool" laurels={false} />);
    expect(laurelsOf(container)).toEqual([]);
    expect(screen.getByRole("img", { name: "Rated 5 out of 5" })).toBeTruthy();
  });

  it("colours the stars and the laurels apart", () => {
    const { container } = render(
      <RatingBadge title="Best design tool" tone="accent" laurelTone="neutral" />,
    );
    expect(screen.getByRole("img").dataset["tone"]).toBe("accent");
    expect(laurelsOf(container).map((laurel) => laurel.dataset["tone"])).toEqual([
      "neutral",
      "neutral",
    ]);
  });

  it("shows another rating, half stars included, and leaves the review count out", () => {
    const { container } = render(<RatingBadge title="Easiest setup" rating={4.5} />);
    const stars = screen.getByRole("img", { name: "Rated 4.5 out of 5" });
    const fills = [...stars.querySelectorAll<HTMLElement>('[data-slot="rating-stars-fill"]')];
    expect(fills.map((fill) => fill.style.width)).toEqual(["100%", "100%", "100%", "100%", "50%"]);
    expect(container.querySelector('[data-slot="rating-badge-description"]')).toBeNull();
  });

  it("says the rating in the page's own language", () => {
    render(<RatingBadge title="Beste ontwerptool" ratingLabel="Beoordeeld met 5 van de 5" />);
    expect(screen.getByRole("img", { name: "Beoordeeld met 5 van de 5" })).toBeTruthy();
  });
});

describe("keyboard", () => {
  it("is not a tab stop as a plain badge", async () => {
    render(
      <>
        <button type="button">Before</button>
        <RatingBadge title="Best design tool" description="2,000+ reviews" />
        <button type="button">After</button>
      </>,
    );
    screen.getByRole("button", { name: "Before" }).focus();
    await userEvent.tab();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "After" }));
  });

  it("as a link is one tab stop, named by its rating, title and review count", async () => {
    render(
      <RatingBadge
        title="Best design tool"
        description="2,000+ reviews"
        rating={4.5}
        render={<a href="#reviews" />}
      />,
    );
    await userEvent.tab();
    expect(document.activeElement).toBe(
      screen.getByRole("link", { name: "Rated 4.5 out of 5 Best design tool 2,000+ reviews" }),
    );
  });
});

describe("axe", () => {
  it("has no violations in any variant and size, with and without laurels, and as a link", async () => {
    const { container } = render(
      <div>
        {(["plain", "outline", "raised"] as const).flatMap((variant) =>
          (["sm", "md", "lg"] as const).map((size) => (
            <RatingBadge
              key={`${variant}-${size}`}
              title="Best design tool"
              description="2,000+ reviews"
              variant={variant}
              size={size}
            />
          )),
        )}
        <RatingBadge title="Best design tool" laurels={false} />
        <RatingBadge title="Best design tool" render={<a href="#reviews" />} />
      </div>,
    );
    expect(await axeViolations(container)).toEqual([]);
  });

  it("flags a rating whose sentence is empty, proving the check can fail", async () => {
    const { container } = render(<RatingBadge title="Best design tool" ratingLabel="" />);
    expect((await axeViolations(container)).join()).toContain("role-img-alt");
  });
});
