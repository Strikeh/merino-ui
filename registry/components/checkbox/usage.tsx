import { Checkbox, CheckboxGroup } from "./checkbox";

export function NotifyBy() {
  return (
    <CheckboxGroup legend="Notify me by" defaultValue={["email"]}>
      <Checkbox label="Email" value="email" />
      <Checkbox label="Text message" value="sms" />
    </CheckboxGroup>
  );
}
