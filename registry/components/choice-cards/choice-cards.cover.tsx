import { Panel } from "../../covers/kit";
import { ChoiceCard, ChoiceCards } from "./choice-cards";

export const coverWidth = 480;

export function Cover() {
  return (
    <Panel className="w-[340px]">
      <ChoiceCards legend="Choose a plan" defaultValue="team">
        <ChoiceCard value="solo" title="Solo" hint="For one person." price="€9" />
        <ChoiceCard value="team" title="Team" hint="Up to ten people." price="€29" />
      </ChoiceCards>
    </Panel>
  );
}
