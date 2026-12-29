import { Panel } from "../../covers/kit";
import { PasswordField } from "./password-field";

export function Cover() {
  return (
    <Panel className="w-[288px]">
      <PasswordField label="New password" defaultValue="wool-harbour-29" defaultRevealed strength />
    </Panel>
  );
}
