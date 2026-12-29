import { Select } from "./select";

const roles = [
  { value: "owner", label: "Owner" },
  { value: "admin", label: "Admin" },
  { value: "editor", label: "Editor" },
  { value: "viewer", label: "Viewer", disabled: true },
];

const regions = [
  {
    label: "Europe",
    options: [
      { value: "brussels", label: "Brussels" },
      { value: "lisbon", label: "Lisbon" },
    ],
  },
  {
    label: "Americas",
    options: [
      { value: "toronto", label: "Toronto" },
      { value: "lima", label: "Lima" },
    ],
  },
];

const statuses = [
  { value: "all", label: "All statuses" },
  { value: "open", label: "Open" },
  { value: "done", label: "Done" },
];

const owners = [
  { value: "anyone", label: "Anyone" },
  { value: "me", label: "Assigned to me" },
];

const sorts = [
  { value: "updated", label: "Last updated" },
  { value: "due", label: "Due date" },
];

/** `open` starts the first list open, so a snapshot can capture it. */
export function Demo({ open }: { open?: boolean }) {
  return (
    <div className="grid min-h-80 max-w-xl content-start gap-5">
      <Select
        label="Role"
        options={roles}
        defaultValue="editor"
        defaultOpen={open === true}
        description="Controls what this person can change."
      />
      <Select label="Region" options={regions} placeholder="Choose a region" />
      <div className="grid gap-5 sm:grid-cols-3">
        <Select label="Small" size="sm" options={roles} defaultValue="admin" />
        <Select label="Medium" size="md" options={roles} defaultValue="admin" />
        <Select label="Large" size="lg" options={roles} defaultValue="admin" />
      </div>
      <Select label="Plan" options={roles} error="Choose a plan to continue." />
      <div className="grid gap-3 sm:grid-cols-3">
        <Select label="Status" size="sm" options={statuses} defaultValue="all" />
        <Select label="Owner" size="sm" options={owners} defaultValue="anyone" />
        <Select label="Sort by" size="sm" options={sorts} defaultValue="updated" />
      </div>
      <Select
        label="Workspace"
        options={roles}
        defaultValue="owner"
        disabled
        description="Only the workspace owner can hand it to someone else."
      />
    </div>
  );
}

export const themeProbe = {
  selector: '[data-slot="select-popup"]',
  hook: "--merino-sheet",
  property: "background-color",
  open: true,
};

export const keyboardPath = [
  { press: "Tab", expectFocus: '[data-slot="select-trigger"]' },
  { press: "Enter", expectVisible: '[data-slot="select-popup"]' },
  { press: "ArrowUp", expectFocus: '[data-slot="select-item"][data-highlighted]' },
  {
    press: "Escape",
    expectHidden: '[data-slot="select-positioner"]:not([hidden])',
    expectFocus: '[data-slot="select-trigger"]',
  },
];
