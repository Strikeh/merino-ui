import { PasswordField } from "./password-field";

export function NewPasswordField() {
  return <PasswordField label="New password" name="password" rules strength suggest />;
}
