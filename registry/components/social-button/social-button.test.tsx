import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { axeViolations, describeContract } from "../../contract/harness";
import { SocialButton, type SocialAction, type SocialProvider } from "./social-button";

// Intent source: the request for sign-in buttons that follow each provider's published guidelines
// (their links are in social-button-artwork.ts) and are built on Button, so they share its states.
describeContract({
  slot: "social-button",
  render: (props) => <SocialButton provider="google" {...props} />,
});

const nameOf = () => screen.getByRole("button").textContent;

describe("interaction", () => {
  const phrases: Record<SocialProvider, Record<SocialAction, string>> = {
    google: {
      "sign-in": "Sign in with Google",
      "sign-up": "Sign up with Google",
      continue: "Continue with Google",
    },
    apple: {
      "sign-in": "Sign in with Apple",
      "sign-up": "Sign up with Apple",
      continue: "Continue with Apple",
    },
    facebook: {
      "sign-in": "Log in with Facebook",
      "sign-up": "Continue with Facebook",
      continue: "Continue with Facebook",
    },
    microsoft: {
      "sign-in": "Sign in with Microsoft",
      "sign-up": "Sign in with Microsoft",
      continue: "Sign in with Microsoft",
    },
    github: {
      "sign-in": "Sign in with GitHub",
      "sign-up": "Sign up with GitHub",
      continue: "Continue with GitHub",
    },
    x: {
      "sign-in": "Sign in with X",
      "sign-up": "Sign up with X",
      continue: "Continue with X",
    },
    dribbble: {
      "sign-in": "Sign in with Dribbble",
      "sign-up": "Sign up with Dribbble",
      continue: "Continue with Dribbble",
    },
  };

  for (const [provider, byAction] of Object.entries(phrases))
    it(`says only what ${provider} approves`, () => {
      for (const [action, words] of Object.entries(byAction)) {
        const { unmount } = render(
          <SocialButton provider={provider as SocialProvider} action={action as SocialAction} />,
        );
        expect(nameOf()).toBe(words);
        unmount();
      }
    });

  it("keeps the words as the name of a button that shows the mark alone", () => {
    render(<SocialButton provider="github" action="continue" iconOnly />);
    const button = screen.getByRole("button", { name: "Continue with GitHub" });
    expect(button.textContent).toBe("");
  });

  it("keeps the words beside Facebook's and Microsoft's marks, which may not stand alone", () => {
    render(
      <>
        {/* @ts-expect-error -- the type refuses it too; plain JavaScript can still ask for it. */}
        <SocialButton provider="facebook" iconOnly />
        {/* @ts-expect-error -- as above */}
        <SocialButton provider="microsoft" iconOnly />
      </>,
    );
    expect(screen.getAllByRole("button").map((button) => button.textContent)).toEqual([
      "Log in with Facebook",
      "Sign in with Microsoft",
    ]);
  });

  it("gives Apple no grey button: it falls back to the white one", () => {
    // @ts-expect-error -- the type refuses it too; plain JavaScript can still ask for it.
    render(<SocialButton provider="apple" variant="neutral" />);
    expect(screen.getByRole("button").style.getPropertyValue("--social-fill")).toBe("#ffffff");
  });

  it("shows a translated phrase, or names the mark with it", () => {
    render(
      <>
        <SocialButton provider="google" label="Inloggen met Google" />
        <SocialButton provider="apple" label="Log in met Apple" iconOnly />
      </>,
    );
    expect(screen.getByRole("button", { name: "Inloggen met Google" }).textContent).toBe(
      "Inloggen met Google",
    );
    expect(screen.getByRole("button", { name: "Log in met Apple" })).toBeTruthy();
  });

  it("shows the app's own file in place of the drawn mark", () => {
    const { container } = render(
      <SocialButton provider="apple" mark={<img src="/apple-logo.svg" alt="" />} />,
    );
    expect(container.querySelector("img")?.getAttribute("src")).toBe("/apple-logo.svg");
    expect(container.querySelectorAll("svg")).toHaveLength(0);
  });

  // Intent: the gradient of Google's G lives in elements it refers to by id. Two buttons with the same
  // ids would share the first one's, and lose the gradient when that one is hidden.
  it("draws each Google mark from its own gradient", () => {
    const { container } = render(
      <>
        <SocialButton provider="google" />
        <SocialButton provider="google" />
      </>,
    );
    const marks = [...container.querySelectorAll("svg")].map((svg) => ({
      ids: [...svg.querySelectorAll("[id]")].map((element) => element.id),
      used: [...svg.querySelectorAll("[mask], [filter], [clip-path]")].flatMap((element) =>
        ["mask", "filter", "clip-path"].flatMap(
          (name) => /^url\(#(.+)\)$/.exec(element.getAttribute(name) ?? "")?.[1] ?? [],
        ),
      ),
    }));
    expect(marks).toHaveLength(2);
    for (const { ids, used } of marks) {
      expect(ids).toHaveLength(3);
      expect(new Set(used)).toEqual(new Set(ids));
    }
    expect(marks[0]!.ids.filter((id) => marks[1]!.ids.includes(id))).toEqual([]);
  });

  it("ignores a press while signing in and keeps its name", async () => {
    const onClick = vi.fn();
    render(<SocialButton provider="google" loading onClick={onClick} />);
    const button = screen.getByRole("button", { name: "Sign in with Google" });
    await userEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
    expect(button.getAttribute("aria-busy")).toBe("true");
  });
});

describe("keyboard", () => {
  it("signs in with Enter and Space, and Tab skips a disabled one", async () => {
    const onClick = vi.fn();
    render(
      <>
        <SocialButton provider="apple" disabled />
        <SocialButton provider="google" onClick={onClick} />
      </>,
    );
    await userEvent.tab();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: /Google/ }));
    await userEvent.keyboard("{Enter} ");
    expect(onClick).toHaveBeenCalledTimes(2);
  });
});

describe("axe", () => {
  it("has no violations with words, as a mark alone, as a link, signing in or disabled", async () => {
    const { container } = render(
      <>
        <SocialButton provider="google" />
        <SocialButton provider="x" variant="filled" iconOnly />
        <SocialButton provider="github" render={<a href="/auth/github" />} />
        <SocialButton provider="microsoft" loading />
        <SocialButton provider="dribbble" disabled />
      </>,
    );
    expect(await axeViolations(container)).toEqual([]);
  });

  it("flags a mark alone without words, proving the check can fail", async () => {
    const { container } = render(<SocialButton provider="github" iconOnly label="" />);
    expect((await axeViolations(container)).join()).toContain("button-name");
  });
});
