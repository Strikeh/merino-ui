import { SocialButton } from "./social-button";

const brands = ["google", "apple", "github", "x", "dribbble"] as const;

export function Example() {
  return (
    <div className="flex flex-col items-center gap-4">
      <p className="text-ui-sm text-fg-muted">Or continue with</p>
      <div className="flex flex-wrap justify-center gap-3">
        {brands.map((brand) => (
          <SocialButton key={brand} provider={brand} action="continue" iconOnly />
        ))}
      </div>
    </div>
  );
}
