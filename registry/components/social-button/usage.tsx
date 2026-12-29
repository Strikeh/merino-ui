import { SocialButton } from "./social-button";

export function SignInOptions() {
  return (
    <div className="flex w-full max-w-80 flex-col gap-3">
      <SocialButton provider="google" render={<a href="/auth/google" />} />
      <SocialButton provider="apple" variant="filled" render={<a href="/auth/apple" />} />
    </div>
  );
}
