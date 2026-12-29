import { SearchField } from "./search-field";

export function Example() {
  return (
    <div className="grid w-full max-w-xs gap-4">
      <SearchField label="Search archive" placeholder="Archive is read only" disabled />
    </div>
  );
}
