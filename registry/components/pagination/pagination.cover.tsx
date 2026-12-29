import { Panel } from "../../covers/kit";
import { Pagination } from "./pagination";

export const coverWidth = 352;

export function Cover() {
  return (
    <Panel className="rounded-[12px] p-2">
      <Pagination aria-label="Results" defaultPage={2} pageCount={9} siblingCount={0} />
    </Panel>
  );
}
