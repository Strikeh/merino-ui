import { Fragment } from "react";
import { SocialButton } from "./social-button";

const looks = ["outline", "filled", "neutral"] as const;

export function Example() {
  return (
    <div className="grid grid-cols-[1fr_auto] gap-3">
      {looks.map((look) => (
        <Fragment key={look}>
          <SocialButton provider="google" variant={look} />
          <SocialButton provider="google" variant={look} iconOnly />
        </Fragment>
      ))}
    </div>
  );
}
