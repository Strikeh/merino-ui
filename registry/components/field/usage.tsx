import { Field } from "./field";
import { CheckboxGroup, Checkbox } from "../checkbox/checkbox";

export function NotifyChannels({ error }: { error?: string }) {
  return (
    <Field group label="Notify me by" description="You can change this later." error={error}>
      <CheckboxGroup>
        <Checkbox value="email" label="Email" />
        <Checkbox value="sms" label="Text message" />
      </CheckboxGroup>
    </Field>
  );
}
