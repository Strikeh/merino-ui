import { Select } from "./select";

export const coverWidth = 384;

export function Cover() {
  return (
    <div className="w-[228px] self-start pt-6.5">
      <Select
        label="Role"
        options={[
          { value: "owner", label: "Owner" },
          { value: "editor", label: "Editor" },
          { value: "viewer", label: "Viewer" },
        ]}
        defaultValue="editor"
        defaultOpen
      />
    </div>
  );
}
