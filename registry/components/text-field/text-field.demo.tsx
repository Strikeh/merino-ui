import { TextField } from "./text-field";

function SearchIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      className="size-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
    >
      <circle cx="7" cy="7" r="4.5" />
      <path d="m10.5 10.5 3 3" />
    </svg>
  );
}

export function Demo() {
  return (
    <div className="grid max-w-xl gap-5">
      <TextField
        label="Email address"
        type="email"
        placeholder="name@example.com"
        description="We only use it to send receipts."
      />
      <TextField label="Search" placeholder="Search projects" leading={<SearchIcon />} />
      <div className="grid gap-5 sm:grid-cols-3">
        <TextField label="Small" size="sm" defaultValue="Value" />
        <TextField label="Medium" size="md" defaultValue="Value" />
        <TextField label="Large" size="lg" defaultValue="Value" />
      </div>
      <TextField label="Project name" defaultValue="a" error="Use at least three characters." />
      <TextField
        label="Account id"
        defaultValue="A-1042"
        disabled
        description="Contact support to change it."
      />
    </div>
  );
}

export const themeProbe = {
  selector: '[data-slot="field"]:not([data-invalid]):not([disabled])',
  hook: "--merino-field-bg",
  property: "background-color",
};

export const keyboardPath = [
  { press: "Tab", expectFocus: 'input[type="email"]' },
  { press: "Tab", expectFocus: 'input[placeholder="Search projects"]' },
];
