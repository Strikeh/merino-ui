import { SocialButton } from "./social-button";

const brands = ["google", "apple", "facebook", "microsoft", "github", "x", "dribbble"] as const;
const withNeutral = ["google", "github", "dribbble"] as const;
const withIconOnly = ["google", "apple", "github", "x", "dribbble"] as const;

export function Demo() {
  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {brands.map((brand) => (
          <SocialButton key={brand} provider={brand} />
        ))}
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {brands.map((brand) => (
          <SocialButton key={brand} provider={brand} variant="filled" action="continue" />
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        {withNeutral.map((brand) => (
          <SocialButton key={brand} provider={brand} variant="neutral" size="md" action="sign-up" />
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        {withIconOnly.map((brand) => (
          <SocialButton key={brand} provider={brand} iconOnly />
        ))}
        {withIconOnly.map((brand) => (
          <SocialButton key={brand} provider={brand} variant="filled" size="md" iconOnly />
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <SocialButton provider="google" loading />
        <SocialButton provider="facebook" variant="filled" loading />
        <SocialButton provider="google" disabled />
        <SocialButton provider="apple" variant="filled" disabled />
      </div>
    </div>
  );
}

export const themeProbe = {
  selector: '[data-slot="social-button"][data-provider="github"][data-variant="outline"]',
  hook: "--merino-button-secondary-bg",
  property: "background-color",
  accent: false,
};

export const keyboardPath = [
  { press: "Tab", expectFocus: '[data-slot="social-button"][data-provider="google"]' },
  { press: "Tab", expectFocus: '[data-slot="social-button"][data-provider="apple"]' },
];
