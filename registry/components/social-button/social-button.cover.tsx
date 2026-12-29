import { SocialButton } from "./social-button";

export const coverWidth = 336;

export function Cover() {
  return (
    <div className="flex w-56 flex-col gap-2.5">
      <SocialButton provider="google" />
      <SocialButton provider="apple" variant="filled" />
      <div className="grid grid-cols-3 gap-2.5">
        <SocialButton provider="github" iconOnly className="w-full" />
        <SocialButton provider="x" iconOnly className="w-full" />
        <SocialButton provider="dribbble" iconOnly className="w-full" />
      </div>
    </div>
  );
}
