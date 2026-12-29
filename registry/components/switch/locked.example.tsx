import { Switch } from "./switch";

export function Example() {
  return (
    <div className="grid gap-4">
      <Switch label="Beta features" disabled />
      <Switch label="Billing alerts" disabled defaultChecked />
    </div>
  );
}
