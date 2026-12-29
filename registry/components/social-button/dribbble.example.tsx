import { Fragment } from "react";
import { SocialButton } from "./social-button";

const looks = ["filled", "outline", "neutral"] as const;

export function Example() {
  return (
    <div className="grid grid-cols-[1fr_auto] gap-3">
      {looks.map((look) => (
        <Fragment key={look}>
          <SocialButton provider="dribbble" variant={look} />
          <SocialButton provider="dribbble" variant={look} iconOnly />
        </Fragment>
      ))}
    </div>
  );
}
