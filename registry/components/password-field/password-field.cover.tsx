import { Panel } from "../../covers/kit";
import { PasswordField } from "./password-field";

export const drawingPart = '[data-slot="password-field-control"] input';

export function Cover() {
  return (
    <Panel className="w-[288px]">
      <PasswordField label="New password" defaultValue="pine-harbour-29" defaultRevealed strength />
    </Panel>
  );
}
