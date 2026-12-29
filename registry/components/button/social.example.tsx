import { SocialButton } from "../social-button/social-button";

export function Example() {
  return (
    <div className="flex w-full max-w-80 flex-col gap-3">
      <SocialButton provider="google" action="continue" />
      <SocialButton provider="facebook" variant="filled" action="continue" />
      <SocialButton provider="apple" variant="filled" action="continue" />
    </div>
  );
}
