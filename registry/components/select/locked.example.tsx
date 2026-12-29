import { Select } from "./select";

const regions = [
  { value: "eu-west", label: "Europe (Frankfurt)" },
  { value: "us-east", label: "United States (Virginia)" },
  { value: "ap-south", label: "Asia Pacific (Singapore)" },
];

export function Example() {
  return (
    <Select
      label="Data region"
      options={regions}
      defaultValue="eu-west"
      disabled
      description="Only the workspace owner can move your data to another region."
      className="max-w-sm"
    />
  );
}
