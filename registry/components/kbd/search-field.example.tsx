import { TextField } from "../text-field/text-field";
import { Kbd } from "./kbd";

export function Example() {
  return (
    <TextField
      label="Search invoices"
      type="search"
      placeholder="Client or number"
      // Shows the shortcut your app binds; Kbd binds no key itself.
      trailing={<Kbd keys="Mod K" />}
      className="max-w-xs"
    />
  );
}
