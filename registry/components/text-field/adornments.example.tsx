import { TextField } from "./text-field";

export function Example() {
  return (
    <div className="grid max-w-md gap-5">
      <TextField
        label="Price"
        type="number"
        defaultValue="49"
        leading={<span aria-hidden="true">€</span>}
        trailing={<span aria-hidden="true">per month</span>}
      />
      <TextField
        label="Workspace address"
        defaultValue="northwind"
        trailing={<span aria-hidden="true">.example.com</span>}
        invalid
        description="This address is already taken."
      />
    </div>
  );
}
