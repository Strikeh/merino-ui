import { Select } from "./select";

const statuses = [
  { value: "all", label: "All statuses" },
  { value: "open", label: "Open" },
  { value: "in-review", label: "In review" },
  { value: "done", label: "Done" },
];

const owners = [
  { value: "anyone", label: "Anyone" },
  { value: "me", label: "Assigned to me" },
  { value: "unassigned", label: "Unassigned" },
];

const sorts = [
  { value: "updated", label: "Last updated" },
  { value: "created", label: "Newest first" },
  { value: "due", label: "Due date" },
];

export function Example() {
  return (
    <div className="@container w-full max-w-2xl">
      <div className="grid gap-3 @lg:grid-cols-3">
        <Select label="Status" size="sm" options={statuses} defaultValue="all" />
        <Select label="Owner" size="sm" options={owners} defaultValue="anyone" />
        <Select label="Sort by" size="sm" options={sorts} defaultValue="updated" />
      </div>
    </div>
  );
}
