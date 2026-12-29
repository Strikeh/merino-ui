import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { axeViolations, describeContract } from "../../contract/harness";
import { CreditCard } from "./credit-card";

const NUMBER = "5210 4478 9036 4821";

describeContract({
  slot: "credit-card",
  render: (props) => (
    <CreditCard
      company="Larkmoor"
      number={NUMBER}
      holder="Noor Vermeer"
      expires="08/29"
      {...props}
    />
  ),
});

/** The groups as a person sees them, with a dot for each digit that is hidden. */
const shown = () =>
  [...document.querySelectorAll('[data-slot="credit-card-number"] > span')].map((group) =>
    [...group.children]
      .map((run) => "•".repeat(run.querySelectorAll("circle").length) || run.textContent)
      .join(""),
  );

describe("interaction", () => {
  // Intent (the brief): show the number with a masked option. A masked number is a secret, so the
  // hidden digits may not stay in the page for a script or a copy to find.
  it("masks all but the last four digits and leaves the others out of the page", () => {
    const { container, rerender } = render(<CreditCard company="Larkmoor" number={NUMBER} />);
    expect(shown()).toEqual(["5210", "4478", "9036", "4821"]);
    rerender(<CreditCard company="Larkmoor" number={NUMBER} masked />);
    expect(shown()).toEqual(["••••", "••••", "••••", "4821"]);
    expect(container.innerHTML).toContain("4821");
    for (const hidden of ["5210", "4478", "9036", "5 2 1 0"])
      expect(container.innerHTML).not.toContain(hidden);
  });

  // Intent: an app that keeps only the last four digits shows the same card.
  it("fills up with dots when it is given the last four digits only", () => {
    render(<CreditCard number="4821" />);
    expect(shown()).toEqual(["••••", "••••", "••••", "4821"]);
  });

  // Intent: the number is spaced as it is printed on the card it stands for.
  it.each([
    ["5210447890364821", ["5210", "4478", "9036", "4821"]],
    ["370288461590374", ["3702", "884615", "90374"]],
    ["5210-4478-9036-4821", ["5210", "4478", "9036", "4821"]],
    ["6304 98715 520417 833", ["6304", "98715", "520417", "833"]],
    ["**** ****** *4821", ["••••", "••••••", "•4821"]],
    ["xxxx-xxxx-xxxx-4821", ["••••", "••••", "••••", "4821"]],
    ["52••••••••••••••", ["52••", "••••", "••••", "••••"]],
  ])("groups %s as it is printed", (number, groups) => {
    render(<CreditCard number={number} />);
    expect(shown()).toEqual(groups);
  });

  // Intent (the brief): keep the card readable by screen readers. Digits run together are read as one
  // amount, and dots as "bullet" sixteen times.
  it("says the number digit by digit, and only the last four when the rest is hidden", () => {
    const { rerender } = render(<CreditCard number={NUMBER} />);
    screen.getByRole("img", { name: "Card number 5 2 1 0, 4 4 7 8, 9 0 3 6, 4 8 2 1" });
    rerender(<CreditCard number={NUMBER} masked />);
    screen.getByRole("img", { name: "Card number ending in 4 8 2 1" });
  });

  it("is a group named by its company, and says what the holder and the date are", () => {
    const { rerender } = render(
      <CreditCard company="Larkmoor" holder="Noor Vermeer" expires="08/29" />,
    );
    const card = screen.getByRole("group", { name: "Larkmoor" });
    expect(card.textContent).toBe("LarkmoorCard holder Noor VermeerExpires 08/29");
    screen.getByRole("img", { name: "Contactless" });
    rerender(<CreditCard contactless={false} />);
    screen.getByRole("group", { name: "Payment card" });
    expect(screen.queryByRole("img")).toBeNull();
  });

  // Intent (the contract's Copy row): every word a component adds can be translated.
  it("takes its own words from labels", () => {
    render(
      <CreditCard
        number="4821"
        holder="Noor Vermeer"
        expires="08/29"
        labels={{
          card: "Betaalkaart",
          numberEndingIn: "Kaartnummer eindigt op",
          holder: "Kaarthouder",
          expires: "Geldig tot",
          contactless: "Contactloos",
        }}
      />,
    );
    const card = screen.getByRole("group", { name: "Betaalkaart" });
    expect(card.textContent).toContain("Kaarthouder Noor Vermeer");
    expect(card.textContent).toContain("Geldig tot 08/29");
    screen.getByRole("img", { name: "Kaartnummer eindigt op 4 8 2 1" });
    screen.getByRole("img", { name: "Contactloos" });
  });

  it("puts the network's own logo in the place of the drawn mark", () => {
    const { container, rerender } = render(<CreditCard contactless={false} mark="petals" />);
    const network = () => container.querySelector('[data-slot="credit-card-network"]')!;
    expect(network().querySelector('svg[aria-hidden="true"]')).not.toBeNull();
    rerender(<CreditCard contactless={false} network={<img src="/network.svg" alt="Tern" />} />);
    expect(network().children).toHaveLength(1);
    screen.getByRole("img", { name: "Tern" });
    rerender(<CreditCard contactless={false} mark="none" />);
    expect(network().children).toHaveLength(0);
  });
});

describe("keyboard", () => {
  // Intent: a card that is a link says all it shows as its name, and stays a link, not a group.
  it("takes focus and its name from its words when it is drawn as a link", () => {
    render(
      <CreditCard
        company="Larkmoor"
        number="4821"
        holder="Noor Vermeer"
        expires="08/29"
        render={<a href="/cards/4821" />}
      />,
    );
    // jsdom has no layout, so it leaves out the spaces a browser puts between the parts.
    const link = screen.getByRole("link", {
      name: /^Larkmoor ?Contactless ?Card number ending in 4 8 2 1 ?Card holder ?Noor Vermeer ?Expires ?08\/29$/,
    });
    link.focus();
    expect(document.activeElement).toBe(link);
  });

  it("is not a tab stop on its own", () => {
    render(<CreditCard company="Larkmoor" number={NUMBER} />);
    const card = screen.getByRole("group");
    card.focus();
    expect(document.activeElement).toBe(document.body);
    expect(card.querySelector("a, button, input, [tabindex]")).toBeNull();
  });
});

describe("axe", () => {
  it("has no violations with every part, and reports a logo without a text alternative", async () => {
    const { container, rerender } = render(
      <CreditCard
        company="Larkmoor"
        number={NUMBER}
        holder="Noor Vermeer"
        expires="08/29"
        network={<img src="/network.svg" alt="Tern" />}
      />,
    );
    expect(await axeViolations(container)).toEqual([]);
    rerender(<CreditCard company="Larkmoor" network={<svg role="img" viewBox="0 0 32 20" />} />);
    expect((await axeViolations(container)).join()).toContain("svg-img-alt");
  });
});
