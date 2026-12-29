import { SearchField } from "./search-field";

export function Example() {
  return (
    <div className="grid w-full max-w-xs gap-4">
      <SearchField label="Small" size="sm" placeholder="Search projects" />
      <SearchField label="Medium" size="md" placeholder="Search projects" />
      <SearchField label="Large" size="lg" placeholder="Search projects" />
    </div>
  );
}
