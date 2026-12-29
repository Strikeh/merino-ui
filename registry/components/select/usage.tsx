import { Select } from "./select";

const roles = [
  { value: "owner", label: "Owner" },
  { value: "editor", label: "Editor" },
];

export function RoleSelect() {
  return <Select label="Role" options={roles} defaultValue="editor" />;
}
