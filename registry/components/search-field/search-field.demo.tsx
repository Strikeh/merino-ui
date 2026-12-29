import { SearchField } from "./search-field";

export function Demo() {
  return (
    <div className="grid max-w-xl gap-5">
      <SearchField
        label="Search projects"
        placeholder="Search projects"
        shortcut="/"
        description="Press / to jump here from anywhere."
      />
      <SearchField label="Search invoices" placeholder="Search invoices" defaultValue="INV-2041" />
      <div className="grid gap-5 sm:grid-cols-3">
        <SearchField label="Small" size="sm" placeholder="Small" />
        <SearchField label="Medium" size="md" placeholder="Medium" />
        <SearchField label="Large" size="lg" placeholder="Large" />
      </div>
      <SearchField label="Search archive" placeholder="Archive is read only" disabled />
    </div>
  );
}

export const themeProbe = {
  selector: '[data-slot="search-field"] [data-slot="field"]:not([disabled])',
  hook: "--merino-field-bg",
  property: "background-color",
};

export const keyboardPath = [
  { press: "Tab", expectFocus: 'input[placeholder="Search projects"]' },
  { press: "Tab", expectFocus: 'input[placeholder="Search invoices"]' },
  { press: "Tab", expectFocus: '[aria-label="Clear search"]' },
];
