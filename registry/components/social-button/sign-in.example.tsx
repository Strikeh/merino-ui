import { SocialButton } from "./social-button";

export function Example() {
  return (
    <div className="flex w-full max-w-80 flex-col gap-3">
      <SocialButton provider="google" />
      <SocialButton provider="facebook" variant="filled" />
      <SocialButton provider="apple" variant="filled" />
    </div>
  );
}
