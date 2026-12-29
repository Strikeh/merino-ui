import { Panel } from "../../covers/kit";
import { SearchField } from "./search-field";

export const coverWidth = 304;

export function Cover() {
  return (
    <Panel className="w-[236px] p-2.5">
      <SearchField label="Search projects" placeholder="Search projects" shortcut="/" />
    </Panel>
  );
}
