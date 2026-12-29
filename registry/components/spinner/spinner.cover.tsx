import { Panel } from "../../covers/kit";
import { Spinner } from "./spinner";

export const coverWidth = 280;

export function Cover() {
  return (
    <Panel className="rounded-full px-5 py-3 font-medium">
      <Spinner label="Loading invoices" showLabel />
    </Panel>
  );
}
