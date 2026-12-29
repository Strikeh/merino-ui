import { SearchField } from "./search-field";

export function ProjectSearch({ onSearch }: { onSearch: (query: string) => void }) {
  return <SearchField label="Search projects" shortcut="/" onValueChange={onSearch} />;
}
