import { Separator } from "./separator";

export function SignInDivider() {
  return (
    <div className="grid gap-4">
      <button type="button">Continue with Google</button>
      <Separator label="or continue with email" />
      <input aria-label="Email address" type="email" />
    </div>
  );
}
