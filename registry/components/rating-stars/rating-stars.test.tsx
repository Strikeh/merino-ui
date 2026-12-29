import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { axeViolations, describeContract } from "../../contract/harness";
import { RatingStars } from "./rating-stars";

// Intent: the user's ask for stars that show a rating from 0 to 5, half stars included, and that a
// screen reader reads as one sentence, such as "Rated 3.5 out of 5".

describeContract({
  slot: "rating-stars",
  render: (props) => <RatingStars rating={3.5} {...props} />,
  composable: false,
});

/** The width of the coloured part of each of the five stars, or "empty" for a star without one. */
const fillsOf = (stars: HTMLElement) =>
  [...stars.querySelectorAll('[data-slot="rating-stars-star"]')].map(
    (star) =>
      star.querySelector<HTMLElement>('[data-slot="rating-stars-fill"]')?.style.width ?? "empty",
  );

const drawn = (rating: number, precision?: "exact") => {
  render(<RatingStars rating={rating} {...(precision ? { precision } : null)} />);
  return fillsOf(screen.getByRole("img"));
};

describe("interaction", () => {
  it.each([
    [0, ["empty", "empty", "empty", "empty", "empty"]],
    [0.5, ["50%", "empty", "empty", "empty", "empty"]],
    [3, ["100%", "100%", "100%", "empty", "empty"]],
    [3.5, ["100%", "100%", "100%", "50%", "empty"]],
    [5, ["100%", "100%", "100%", "100%", "100%"]],
  ])("fills the stars of a rating of %s", (rating, fills) => {
    expect(drawn(rating)).toEqual(fills);
  });

  it.each([
    [4.2, ["100%", "100%", "100%", "100%", "empty"]],
    [4.3, ["100%", "100%", "100%", "100%", "50%"]],
    [4.7, ["100%", "100%", "100%", "100%", "50%"]],
    [4.8, ["100%", "100%", "100%", "100%", "100%"]],
  ])("draws a rating of %s to the nearest half star", (rating, fills) => {
    expect(drawn(rating)).toEqual(fills);
  });

  it("fills the last star to its exact share when asked", () => {
    expect(drawn(2.25, "exact")).toEqual(["100%", "100%", "25%", "empty", "empty"]);
  });

  it.each([
    [-1, "Rated 0 out of 5", ["empty", "empty", "empty", "empty", "empty"]],
    [7, "Rated 5 out of 5", ["100%", "100%", "100%", "100%", "100%"]],
  ])("counts a rating of %s as the nearest end of the scale", (rating, sentence, fills) => {
    render(<RatingStars rating={rating} />);
    expect(fillsOf(screen.getByRole("img", { name: sentence }))).toEqual(fills);
  });

  it("says the rating itself to one decimal, not the half star it is drawn to", () => {
    render(<RatingStars rating={4.68} showValue />);
    expect(screen.getByRole("img", { name: "Rated 4.7 out of 5" }).textContent).toBe("4.7");
  });

  it("writes no number unless asked", () => {
    render(<RatingStars rating={3.5} />);
    expect(screen.getByRole("img").textContent).toBe("");
  });

  it("takes the sentence and the number's language for a page in another language", () => {
    render(
      <RatingStars
        rating={3.5}
        label="Beoordeeld met 3,5 van de 5 sterren"
        locale="nl"
        showValue
      />,
    );
    const stars = screen.getByRole("img", { name: "Beoordeeld met 3,5 van de 5 sterren" });
    expect(stars.textContent).toBe("3,5");
  });
});

describe("keyboard", () => {
  it("is not a tab stop", async () => {
    render(
      <>
        <button type="button">Before</button>
        <RatingStars rating={3.5} />
        <button type="button">After</button>
      </>,
    );
    screen.getByRole("button", { name: "Before" }).focus();
    await userEvent.tab();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "After" }));
  });
});

describe("axe", () => {
  it("has no violations at any size and tone, with and without the number", async () => {
    const { container } = render(
      <div>
        {(["sm", "md", "lg"] as const).map((size) => (
          <RatingStars key={size} rating={3.5} size={size} showValue />
        ))}
        {(["gold", "accent", "neutral"] as const).map((tone) => (
          <RatingStars key={tone} rating={3.5} tone={tone} />
        ))}
      </div>,
    );
    expect(await axeViolations(container)).toEqual([]);
  });

  it("flags stars whose sentence is empty, proving the check can fail", async () => {
    const { container } = render(<RatingStars rating={3.5} label="" />);
    expect((await axeViolations(container)).join()).toContain("role-img-alt");
  });
});
