import { SearchField } from "./search-field";

export function Example() {
  return (
    <div className="max-w-sm">
      <SearchField
        label="Search the docs"
        placeholder="Search the docs"
        shortcut="/"
        showLabel
        description="Press / anywhere on the page to jump here."
      />
    </div>
  );
}
